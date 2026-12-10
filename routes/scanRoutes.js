const express = require("express")
const router = express.Router()
const multer = require("multer")
const auth = require("../middleware/auth")
const scanController = require("../controllers/scanController")

const upload = multer({ dest: "uploads/" })

router.get("/all", auth, scanController.getAllScans)

router.post("/", auth, upload.single("image"), scanController.processScan)

router.put("/toggle-status", auth, scanController.toggleStatus)

module.exports = router
