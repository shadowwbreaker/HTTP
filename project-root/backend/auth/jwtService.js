const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_BYTES = 64;

function generateAccessToken(user) {
    const payload = {
        userId: user.id,
        email: user.email
    };

    const token = jwt.sign(
        payload,
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL }
    );

    return token;
}

function verifyAccessToken(token) {
    try {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
        throw new Error("Invalid token");
    }
}

function generateRefreshToken() {
    return crypto.randomBytes(REFRESH_TOKEN_BYTES).toString("hex");
}

module.exports = {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken
};