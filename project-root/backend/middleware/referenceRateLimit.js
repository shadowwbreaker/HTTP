const {
  referenceLimiter
} = require("../services/rateLimit/limiters");

async function referenceRateLimit(req, res, next) {

  const userId = req.user.id;

  const result = await referenceLimiter.check(userId);

  if (!result.allowed) {

    return res.status(429).json({
      error: "Too many reference uploads"
    });

  }

  next();

}

module.exports = referenceRateLimit;