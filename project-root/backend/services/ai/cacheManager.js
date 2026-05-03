const crypto = require("crypto");

const cache = new Map();

function generateKey(input) {

    const hash =
        crypto
        .createHash("sha256")
        .update(JSON.stringify(input))
        .digest("hex");

    return hash;

}

function setCache(input, result, ttlSeconds = 3600) {

    const key = generateKey(input);

    const expires =
        Date.now() + (ttlSeconds * 1000);

    cache.set(key, {
        result,
        expires
    });

}

function getCache(input) {

    const key = generateKey(input);

    const entry =
        cache.get(key);

    if (!entry) {
        return null;
    }

    if (Date.now() > entry.expires) {

        cache.delete(key);
        return null;

    }

    return entry.result;

}

function clearExpired() {

    const now = Date.now();

    for (const [key, value] of cache.entries()) {

        if (value.expires < now) {
            cache.delete(key);
        }

    }

}

setInterval(clearExpired, 60000);

module.exports = {

    setCache,
    getCache

};