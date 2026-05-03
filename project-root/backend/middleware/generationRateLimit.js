const {
  generationLimiter
} = require("../services/rateLimit/limiters");

async function generationRateLimit(req, res, next) {

  const userId = req.user.id;

  const result = await generationLimiter.check(userId);

  if (!result.allowed) {

    return res.status(429).json({
      error: "Generation rate limit exceeded"
    });

  }

  next();

}

module.exports = generationRateLimit;