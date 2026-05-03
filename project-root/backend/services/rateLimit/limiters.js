const SlidingWindowLimiter = require("./slidingWindowLimiter");
const limits = require("../../config/rateLimits");

const globalLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:global",
  windowSize: limits.global.window,
  maxRequests: limits.global.max
});

const ipLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:ip",
  windowSize: limits.ip.window,
  maxRequests: limits.ip.max
});

const userLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:user",
  windowSize: limits.user.window,
  maxRequests: limits.user.max
});

const generationLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:generation",
  windowSize: limits.generation.window,
  maxRequests: limits.generation.max
});

const referenceLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:reference",
  windowSize: limits.referenceUpload.window,
  maxRequests: limits.referenceUpload.max
});

const figmaLimiter = new SlidingWindowLimiter({
  keyPrefix: "ratelimit:figma",
  windowSize: limits.figmaImport.window,
  maxRequests: limits.figmaImport.max
});

module.exports = {
  globalLimiter,
  ipLimiter,
  userLimiter,
  generationLimiter,
  referenceLimiter,
  figmaLimiter
};