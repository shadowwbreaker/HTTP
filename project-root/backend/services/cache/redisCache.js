const redis = require("../../core/redisClient");

async function get(key) {

  const value = await redis.get(key);

  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }

}

async function set(key, value, ttl = 86400) {

  await redis.set(
    key,
    JSON.stringify(value),
    "EX",
    ttl
  );

}

async function del(key) {
  await redis.del(key);
}

module.exports = {
  get,
  set,
  del
};