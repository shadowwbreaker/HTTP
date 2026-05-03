const express = require("express");
const auth = require("../middleware/authMiddleware");
const controller = require("../controllers/billingController");

const router = express.Router();

router.get("/plan", auth, controller.getPlan);

router.get("/usage", auth, controller.getUsage);

router.get("/can-generate", auth, controller.checkGeneration);

module.exports = router;