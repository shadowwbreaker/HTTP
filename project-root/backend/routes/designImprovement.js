// backend/routes/designImprovement.js

const express = require("express");

const router = express.Router();

const {
  improveDesignAPI
} = require("../controllers/designImprovementController");

router.post("/improve", improveDesignAPI);

module.exports = router;