const express = require("express")

const controller = require("../controllers/editorController")

const router = express.Router()

router.post("/update", controller.update)
router.post("/autosave", controller.autosave)
router.post("/undo", controller.undo)

router.post("/version", controller.createVersion)
router.get("/versions/:projectId", controller.getVersions)

module.exports = router