const scanService = require("../services/scanService")

exports.getAllScans = async (req, res) => {
  try {
    const records = await scanService.fetchAllRecords()
    res.status(200).json(records)
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch archive" })
  }
}

exports.processScan = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" })

    const result = await scanService.handleAIProcessing(
      req.body,
      req.file,
      req.user
    )

    if (result.error)
      return res.status(result.code || 400).json({ error: result.error })

    res.status(200).json(result)
  } catch (err) {
    res.status(500).json({ error: err.message || "Internal Server Error" })
  }
}

exports.toggleStatus = async (req, res) => {
  try {
    const updated = await scanService.updateRecordStatus(req.body, req.user)
    res.status(200).json(updated)
  } catch (err) {
    res.status(err.code || 400).json({ error: err.message })
  }
}
