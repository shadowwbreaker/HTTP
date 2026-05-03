// backend/routes/billingRoutes.js

const express = require("express");

const router = express.Router();

const {
  getBillingInfo
} = require("../controllers/billingController");

router.get("/info", getBillingInfo);

module.exports = router;