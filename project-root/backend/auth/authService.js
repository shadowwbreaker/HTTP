const { hashPassword, comparePassword } = require("./passwordService");
const { generateAccessToken, generateRefreshToken } = require("./jwtService");
const crypto = require("crypto");

const pool = require("../core/database");

async function createUser(email, password) {
    const client = await pool.connect();

    try {
        const existing = await client.query(
            "SELECT id FROM users WHERE email=$1",
            [email]
        );

        if (existing.rows.length > 0) {
            throw new Error("User already exists");
        }

        const passwordHash = await hashPassword(password);

        const result = await client.query(
            `
            INSERT INTO users (email, password_hash, created_at)
            VALUES ($1,$2,NOW())
            RETURNING id,email
            `,
            [email, passwordHash]
        );

        return result.rows[0];

    } finally {
        client.release();
    }
}

async function loginUser(email, password) {
    const client = await pool.connect();

    try {

        const result = await client.query(
            "SELECT * FROM users WHERE email=$1",
            [email]
        );

        if (result.rows.length === 0) {
            throw new Error("Invalid credentials");
        }

        const user = result.rows[0];

        const valid = await comparePassword(password, user.password_hash);

        if (!valid) {
            throw new Error("Invalid credentials");
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken();

        const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

        await client.query(
            `
            INSERT INTO refresh_tokens (user_id, token_hash, created_at, expires_at)
            VALUES ($1,$2,NOW(), NOW() + interval '30 days')
            `,
            [user.id, tokenHash]
        );

        return {
            accessToken,
            refreshToken
        };

    } finally {
        client.release();
    }
}

async function refreshAccessToken(refreshToken) {

    const tokenHash = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    const client = await pool.connect();

    try {

        const result = await client.query(
            `
            SELECT rt.*, u.email
            FROM refresh_tokens rt
            JOIN users u ON u.id = rt.user_id
            WHERE rt.token_hash=$1
            AND rt.expires_at > NOW()
            `,
            [tokenHash]
        );

        if (result.rows.length === 0) {
            throw new Error("Invalid refresh token");
        }

        const tokenRecord = result.rows[0];

        const user = {
            id: tokenRecord.user_id,
            email: tokenRecord.email
        };

        const newAccessToken = generateAccessToken(user);

        return {
            accessToken: newAccessToken
        };

    } finally {
        client.release();
    }
}

async function logout(refreshToken) {

    const tokenHash = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    const client = await pool.connect();

    try {

        await client.query(
            "DELETE FROM refresh_tokens WHERE token_hash=$1",
            [tokenHash]
        );

        return true;

    } finally {
        client.release();
    }
}

module.exports = {
    createUser,
    loginUser,
    refreshAccessToken,
    logout
};