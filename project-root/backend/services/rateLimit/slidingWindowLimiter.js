const redis = require("../../core/redisClient");

class SlidingWindowLimiter {

  constructor({
    keyPrefix,
    windowSize,
    maxRequests
  }) {

    this.keyPrefix = keyPrefix;
    this.windowSize = windowSize;
    this.maxRequests = maxRequests;

  }

  async check(identifier) {

    const now = Date.now();
    const key = `${this.keyPrefix}:${identifier}`;

    const pipeline = redis.pipeline();

    pipeline.zremrangebyscore(
      key,
      0,
      now - this.windowSize
    );

    pipeline.zcard(key);

    pipeline.zadd(
      key,
      now,
      `${now}-${Math.random()}`
    );

    pipeline.expire(
      key,
      Math.ceil(this.windowSize / 1000)
    );

    const results = await pipeline.exec();

    const requestCount = results[1][1];

    if (requestCount >= this.maxRequests) {

      return {
        allowed: false,
        remaining: 0
      };

    }

    return {
      allowed: true,
      remaining: this.maxRequests - requestCount - 1
    };

  }

}

module.exports = SlidingWindowLimiter;