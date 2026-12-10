// const mongoose = require("mongoose")

// const PrescriptionSchema = new mongoose.Schema(
//   {
//     patientName: { type: String, required: true },
//     patientAge: { type: Number },
//     patientGender: { type: String },
//     drugName: { type: String, required: true },
//     patientHash: { type: String, required: true },
//     status: { type: String, enum: ["VALID", "USED"], default: "VALID" },
//     doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//     pharmacyId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
//   },
//   { timestamps: true }
// )

// module.exports = mongoose.model("Prescription", PrescriptionSchema)

const mongoose = require("mongoose")

const PrescriptionSchema = new mongoose.Schema(
  {
    // --- රෝගියාගේ මූලික විස්තර ---
    patientName: { type: String, required: true },
    patientAge: { type: Number },
    patientGender: { type: String },
    patientHash: { type: String, required: true, index: true }, // වේගවත් සෙවීම් සඳහා Index කර ඇත

    // --- ඖෂධය සහ මාත්‍රාව පිළිබඳ විස්තර (AI එකෙන් කියවන දත්ත) ---
    drugName: { type: String, required: true },
    dosage: { type: String }, // උදා: "500mg"
    frequency: { type: String }, // උදා: "TDS", "BD"

    // --- AI Validation සහ Fraud Detection දත්ත ---
    isValid: { type: Boolean, default: false },
    fraudStatus: { type: String, default: "Safe" }, // Safe, Suspicious, High Risk
    fraudProbability: { type: String }, // උ: "80%"
    alerts: [{ type: String }], // AI එකෙන් දෙන අනතුරු ඇඟවීම් ලැයිස්තුව

    // --- පද්ධති තත්ත්වයන් සහ සම්බන්ධතා ---
    status: {
      type: String,
      enum: ["VALID", "USED", "FLAGGED", "EXPIRED"],
      default: "VALID"
    },

    // සම්බන්ධිත වෛද්‍යවරයා සහ ෆාමසිය
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    pharmacyId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true } // createdAt සහ updatedAt ස්වයංක්‍රීයව එකතු වේ
)

module.exports = mongoose.model("Prescription", PrescriptionSchema)