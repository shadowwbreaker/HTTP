const {
  figmaLimiter
} = require("../services/rateLimit/limiters");

async function figmaRateLimit(req, res, next) {

  const userId = req.user.id;

  const result = await figmaLimiter.check(userId);

  if (!result.allowed) {

    return res.status(429).json({
      error: "Too many figma imports"
    });

  }

  next();

}

module.exports = figmaRateLimit;