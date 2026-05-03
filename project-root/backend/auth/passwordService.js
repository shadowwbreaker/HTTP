const bcrypt = require("bcrypt");

const SALT_ROUNDS = 12;

async function hashPassword(password) {
    if (!password || typeof password !== "string") {
        throw new Error("Invalid password");
    }

    if (password.length < 8) {
        throw new Error("Password must be at least 8 characters");
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash;
}

async function comparePassword(password, hash) {
    if (!password || !hash) {
        return false;
    }

    return bcrypt.compare(password, hash);
}

module.exports = {
    hashPassword,
    comparePassword
};