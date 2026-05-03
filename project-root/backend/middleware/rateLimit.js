const {
  globalLimiter,
  ipLimiter,
  userLimiter
} = require("../services/rateLimit/limiters");

async function rateLimit(req, res, next) {

  try {

    const ip = req.ip;

    const globalCheck = await globalLimiter.check("global");

    if (!globalCheck.allowed) {
      return res.status(429).json({
        error: "Global rate limit exceeded"
      });
    }

    const ipCheck = await ipLimiter.check(ip);

    if (!ipCheck.allowed) {
      return res.status(429).json({
        error: "Too many requests from IP"
      });
    }

    if (req.user) {

      const userCheck = await userLimiter.check(req.user.id);

      if (!userCheck.allowed) {
        return res.status(429).json({
          error: "User rate limit exceeded"
        });
      }

    }

    next();

  } catch (err) {

    next(err);

  }

}

module.exports = rateLimit;