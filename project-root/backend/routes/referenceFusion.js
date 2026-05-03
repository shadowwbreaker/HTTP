// backend/routes/referenceFusion.js

const express = require("express");
const router = express.Router();

const {
  generateDesignFromReferences
} = require("../controllers/referenceFusionController");

router.post("/generate", generateDesignFromReferences);

module.exports = router;