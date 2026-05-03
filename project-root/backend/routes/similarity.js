// backend/routes/similarity.js

const express = require("express");
const router = express.Router();

const {
  generateWithSimilarity
} = require("../controllers/similarityControllerAPI");

router.post("/generate", generateWithSimilarity);

module.exports = router;