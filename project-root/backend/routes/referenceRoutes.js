const express = require("express")

const controller = require("../controllers/referenceController")

const router = express.Router()

router.post("/analyze-reference", controller.analyze)

module.exports = router