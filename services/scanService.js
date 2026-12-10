const axios = require("axios")
const crypto = require("crypto")
const fs = require("fs")
const FormData = require("form-data")
const Prescription = require("../models/Prescription")

const PYTHON_AI_URL = "http://localhost:5000/scan"

exports.fetchAllRecords = async () => {
  return await Prescription.find().sort({ createdAt: -1 })
}

exports.handleAIProcessing = async (body, file, user) => {
  const { patientName, patientAge, patientGender } = body
  const filePath = file.path

  try {
    const form = new FormData()
    form.append("image", fs.createReadStream(filePath))

    const aiRes = await axios.post(PYTHON_AI_URL, form, {
      headers: form.getHeaders()
    })

    // --- Python response එක නිවැරදිව කියවීම ---
    // Python එවන්නේ { status, raw_ocr, result } ලෙසයි.
    // result ඇතුළේ drug_details, prescription_details, validation ඇත.
    const { result, raw_ocr } = aiRes.data
    const { drug_details, validation, prescription_details } = result

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

    const pHash = crypto
      .createHash("sha256")
      .update(`${patientName}-${patientAge}` || "anon")
      .digest("hex")

    if (user.role === "DOCTOR") {
      const rx = new Prescription({
        patientName,
        patientAge,
        patientGender,
        // මෙතැන නිවැරදි කරන ලදී: drug_details.name භාවිතා කරයි
        drugName: drug_details.name || "Unknown Drug",
        dosage: prescription_details.detected_dosage || "N/A",
        frequency: prescription_details.frequency || "N/A",
        patientHash: pHash,
        doctorId: user.id,
        isValid: validation.is_valid,
        fraudStatus: validation.fraud_status,
        fraudProbability: validation.fraud_probability,
        alerts: validation.alerts,
        status: validation.fraud_status === "Safe" ? "VALID" : "FLAGGED"
      })

      await rx.save()

      return {
        drug: rx.drugName,
        validation: validation,
        patientHash: pHash,
        status: rx.status,
        message: "Prescription record created successfully."
      }
    }

    if (user.role === "PHARMACY") {
      const existingRx = await Prescription.findOne({
        patientHash: pHash,
        status: "VALID"
      })

      if (!existingRx) {
        return {
          error: "No valid prescription found or already used.",
          code: 404
        }
      }

      // drug_details.name සමග සසඳයි
      if (
        existingRx.drugName.toLowerCase() !== drug_details.name.toLowerCase()
      ) {
        return {
          error: `Fraud Detected! Mismatch. Expected: ${existingRx.drugName}, Detected: ${drug_details.name}`,
          code: 403
        }
      }

      existingRx.status = "USED"
      existingRx.pharmacyId = user.id
      await existingRx.save()

      return {
        drug: existingRx.drugName,
        patientName: existingRx.patientName,
        status: "SUCCESSFULLY_VERIFIED",
        message: "Prescription marked as USED."
      }
    }

    return {
      drug: drug_details.name,
      validation: validation,
      status: "VIEW_ONLY"
    }
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    console.error("Scan Service Error:", err.message)
    throw new Error(
      err.response?.data?.message || "AI Service Connection Failed"
    )
  }
}

exports.updateRecordStatus = async (body, user) => {
  const { prescriptionId, newStatus } = body
  const rx = await Prescription.findById(prescriptionId)
  if (!rx) throw new Error("Prescription not found")
  if (user.role === "DOCTOR" && rx.doctorId.toString() !== user.id)
    throw new Error("Unauthorized")
  rx.status = newStatus
  if (user.role === "PHARMACY") rx.pharmacyId = user.id
  await rx.save()
  return { msg: `Status updated to ${newStatus}`, record: rx }
}
// // const axios = require("axios")
// // const crypto = require("crypto")
// // const fs = require("fs")
// // const FormData = require("form-data")
// // const Prescription = require("../models/Prescription")

// // const PYTHON_AI_URL = "http://localhost:5000/scan"

// // exports.fetchAllRecords = async () => {
// //   return await Prescription.find().sort({ createdAt: -1 })
// // }

// // exports.handleAIProcessing = async (body, file, user) => {
// //   const { modelToggle, patientName, patientAge, patientGender } = body
// //   const filePath = file.path

// //   try {
// //     const form = new FormData()
// //     form.append("image", fs.createReadStream(filePath))
// //     form.append("type", modelToggle)

// //     const aiRes = await axios.post(PYTHON_AI_URL, form, {
// //       headers: form.getHeaders()
// //     })

// //     const drug = aiRes.data.detected_drug

// //     if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

// //     const pHash = crypto
// //       .createHash("sha256")
// //       .update(`${patientName}-${patientAge}` || "anon")
// //       .digest("hex")

// //     if (user.role === "DOCTOR") {
// //       const rx = new Prescription({
// //         patientName,
// //         patientAge,
// //         patientGender,
// //         drugName: drug,
// //         patientHash: pHash,
// //         doctorId: user.id,
// //         status: "VALID"
// //       })
// //       await rx.save()
// //       return {
// //         drug,
// //         patientName,
// //         patientHash: pHash,
// //         status: "Prescription Issued"
// //       }
// //     }

// //     if (user.role === "PHARMACY") {
// //       const rx = await Prescription.findOne({
// //         patientHash: pHash,
// //         status: "VALID"
// //       })

// //       if (rx) {
// //         rx.status = "USED"
// //         rx.pharmacyId = user.id
// //         await rx.save()
// //         return {
// //           drug: rx.drugName,
// //           patientName: rx.patientName,
// //           status: "Prescription Marked as USED"
// //         }
// //       }
// //       return { error: "Already Used or Invalid Prescription", code: 404 }
// //     }

// //     return { drug, patientName, status: "Public View Only" }
// //   } catch (err) {
// //     if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
// //     throw new Error("AI Service Connection Failed")
// //   }
// // }

// // exports.updateRecordStatus = async (body, user) => {
// //   const { prescriptionId, newStatus } = body

// //   const rx = await Prescription.findById(prescriptionId)
// //   if (!rx) {
// //     const err = new Error("Prescription not found")
// //     err.code = 404
// //     throw err
// //   }

// //   if (user.role === "DOCTOR" && rx.doctorId.toString() !== user.id) {
// //     const err = new Error("Unauthorized access")
// //     err.code = 403
// //     throw err
// //   }

// //   rx.status = newStatus
// //   if (user.role === "PHARMACY") rx.pharmacyId = user.id

// //   await rx.save()
// //   return { msg: `Status successfully updated to ${newStatus}`, rx }
// // }

// const axios = require("axios")
// const crypto = require("crypto")
// const fs = require("fs")
// const FormData = require("form-data")
// const Prescription = require("../models/Prescription")

// // Python AI සර්වර් එකේ URL එක
// const PYTHON_AI_URL = "http://localhost:5000/scan"

// /**
//  * සියලුම ස්කෑන් වාර්තා ලබා ගැනීම
//  */
// exports.fetchAllRecords = async () => {
//   return await Prescription.find().sort({ createdAt: -1 })
// }

// /**
//  * AI සැකසුම් සහ වට්ටෝරු තහවුරු කිරීමේ ප්‍රධාන ශ්‍රිතය
//  */
// exports.handleAIProcessing = async (body, file, user) => {
//   const { patientName, patientAge, patientGender } = body
//   const filePath = file.path

//   try {
//     // 1. Python AI සර්වර් එකට පින්තූරය යැවීම
//     const form = new FormData()
//     form.append("image", fs.createReadStream(filePath))

//     const aiRes = await axios.post(PYTHON_AI_URL, form, {
//       headers: form.getHeaders()
//     })

//     // AI එකෙන් එවන දත්ත වෙන් කර ගැනීම
//     const { detected_drug, result, raw_ocr } = aiRes.data
//     const { validation, prescription_details } = result

//     // පින්තූරය පාවිච්චි කර අවසන් වූ පසු මකා දැමීම
//     if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

//     // 2. රෝගියා හඳුනා ගැනීමට Hash එකක් සෑදීම
//     const pHash = crypto
//       .createHash("sha256")
//       .update(`${patientName}-${patientAge}` || "anon")
//       .digest("hex")

//     // --- පියවර A: වෛද්‍යවරයකු (DOCTOR) Scan කරන විට ---
//     if (user.role === "DOCTOR") {
//       const rx = new Prescription({
//         patientName,
//         patientAge,
//         patientGender,
//         drugName: detected_drug,
//         dosage: prescription_details.detected_dosage || "N/A",
//         frequency: prescription_details.frequency || "N/A",
//         patientHash: pHash,
//         doctorId: user.id,
//         // AI Validation දත්ත
//         isValid: validation.is_valid,
//         fraudStatus: validation.fraud_status,
//         fraudProbability: validation.fraud_probability,
//         alerts: validation.alerts,
//         // AI එක 'High Risk' කිව්වොත් පද්ධතිය එය FLAGGED ලෙස සලකුණු කරයි
//         status: validation.fraud_status === "Safe" ? "VALID" : "FLAGGED"
//       })

//       await rx.save()

//       return {
//         drug: detected_drug,
//         validation: validation,
//         patientHash: pHash,
//         status: rx.status,
//         message: "Prescription record created successfully."
//       }
//     }

//     // --- පියවර B: ෆාමසියක් (PHARMACY) Scan කරන විට ---
//     if (user.role === "PHARMACY") {
//       // රෝගියාගේ නම සහ වයස අනුව පද්ධතියේ ඇති VALID වට්ටෝරුවක් සොයයි
//       const existingRx = await Prescription.findOne({
//         patientHash: pHash,
//         status: "VALID"
//       })

//       if (!existingRx) {
//         return {
//           error:
//             "No valid prescription found for this patient or it is already used.",
//           code: 404
//         }
//       }

//       // Fraud Check: AI එකෙන් අඳුරගත් බෙහෙත සහ පද්ධතියේ ඇති බෙහෙත සමානදැයි බැලීම
//       // මෙය වට්ටෝරුවේ නම වෙනස් කර ඇති අවස්ථා (Altered Prescriptions) අල්ලා ගනී
//       if (existingRx.drugName.toLowerCase() !== detected_drug.toLowerCase()) {
//         return {
//           error: `Fraud Detected! Prescription drug mismatch. Expected: ${existingRx.drugName}, Detected: ${detected_drug}`,
//           code: 403
//         }
//       }

//       // වට්ටෝරුව භාවිතා කළ බවට සලකුණු කිරීම
//       existingRx.status = "USED"
//       existingRx.pharmacyId = user.id
//       await existingRx.save()

//       return {
//         drug: existingRx.drugName,
//         patientName: existingRx.patientName,
//         dosage: existingRx.dosage,
//         status: "SUCCESSFULLY_VERIFIED",
//         message: "Prescription verified and marked as USED."
//       }
//     }

//     // පොදු පරිශීලකයෙකුට (Public/Patient) දත්ත පෙන්වීම පමණි
//     return {
//       drug: detected_drug,
//       validation: validation,
//       status: "VIEW_ONLY"
//     }
//   } catch (err) {
//     // වැරැද්දක් වුණොත් පින්තූරය මකා දැමීම
//     if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
//     console.error("Scan Service Error:", err.message)
//     throw new Error(
//       err.response?.data?.message || "AI Service Connection Failed"
//     )
//   }
// }

// /**
//  * වට්ටෝරුවේ තත්ත්වය (Status) අතින් වෙනස් කිරීම
//  */
// exports.updateRecordStatus = async (body, user) => {
//   const { prescriptionId, newStatus } = body

//   const rx = await Prescription.findById(prescriptionId)
//   if (!rx) {
//     const err = new Error("Prescription not found")
//     err.code = 404
//     throw err
//   }

//   // Doctor කෙනෙකුට වෙනස් කළ හැක්කේ තමන් නිකුත් කළ වට්ටෝරු පමණි
//   if (user.role === "DOCTOR" && rx.doctorId.toString() !== user.id) {
//     const err = new Error("Unauthorized access to this record")
//     err.code = 403
//     throw err
//   }

//   rx.status = newStatus
//   if (user.role === "PHARMACY") rx.pharmacyId = user.id

//   await rx.save()
//   return { msg: `Status successfully updated to ${newStatus}`, record: rx }
// }
