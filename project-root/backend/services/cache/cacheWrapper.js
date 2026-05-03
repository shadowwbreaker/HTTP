const cache = require("./redisCache");

async function cached(key, fn, ttl = 86400) {

  const cachedValue = await cache.get(key);

  if (cachedValue) {
    return cachedValue;
  }

  const result = await fn();

  await cache.set(key, result, ttl);

  return result;

}

module.exports = cached;