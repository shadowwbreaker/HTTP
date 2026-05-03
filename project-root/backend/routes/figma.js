// backend/routes/figma.js

const express = require("express");
const router = express.Router();

const {
  importFigmaReference
} = require("../controllers/figmaController");

router.post("/import", importFigmaReference);

module.exports = router;