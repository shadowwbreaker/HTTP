const express = require("express");

const controller = require("../controllers/previewController");

const router = express.Router();

router.get(
  "/preview/:projectId",
  controller.preview
);

module.exports = router;