const redis = require("../../core/redis");

const CACHE_TTL = 300;

function cacheKey(projectId) {
  return `preview:${projectId}`;
}

async function getPreview(projectId) {

  const key = cacheKey(projectId);

  const cached = await redis.get(key);

  if (!cached) return null;

  return cached;
}

async function setPreview(projectId, html) {

  const key = cacheKey(projectId);

  await redis.set(
    key,
    html,
    "EX",
    CACHE_TTL
  );

}

async function invalidatePreview(projectId) {

  const key = cacheKey(projectId);

  await redis.del(key);

}

module.exports = {
  getPreview,
  setPreview,
  invalidatePreview
};