const express = require("express")

const controller = require("../controllers/multiReferenceController")

const router = express.Router()

router.post("/analyze-multi", controller.analyzeMulti)

module.exports = router