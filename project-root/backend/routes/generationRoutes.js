const express = require("express");

const router = express.Router();

const generationController = require("../controllers/generationController");

const {
    generationCooldownMiddleware,
    generationLimitMiddleware,
    queueProtectionMiddleware
} = require("../middleware/rateLimiter");

router.post(
    "/generate",
    generationCooldownMiddleware,
    generationLimitMiddleware,
    queueProtectionMiddleware,
    generationController.generate
);

module.exports = router;