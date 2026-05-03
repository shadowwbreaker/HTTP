// backend/routes/references.js

const express = require("express");
const router = express.Router();

const {
  uploadImageReference,
  analyzeWebsite
} = require("../controllers/referenceController");

router.post("/image", uploadImageReference);

router.post("/website", analyzeWebsite);

module.exports = router;