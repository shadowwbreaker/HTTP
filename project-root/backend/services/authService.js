const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "30d";
const SALT_ROUNDS = 12;

function generateAccessToken(user) {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: ACCESS_TOKEN_TTL
        }
    );
}

function generateRefreshToken(user) {
    return jwt.sign(
        {
            id: user.id
        },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: REFRESH_TOKEN_TTL
        }
    );
}

async function register({ email, password }) {

    if (!email || !password) {
        throw new Error("Email and password required");
    }

    if (password.length < 8) {
        throw new Error("Password too short");
    }

    const existing = await User.findByEmail(email);

    if (existing) {
        throw new Error("User already exists");
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
        email,
        password: hash
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
        user: {
            id: user.id,
            email: user.email
        },
        accessToken,
        refreshToken
    };
}

async function login({ email, password }) {

    const user = await User.findByEmail(email);

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        throw new Error("Invalid credentials");
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
        user: {
            id: user.id,
            email: user.email
        },
        accessToken,
        refreshToken
    };
}

async function refresh(refreshToken) {

    try {

        const payload = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        const user = await User.findById(payload.id);

        if (!user) {
            throw new Error("User not found");
        }

        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };

    } catch (err) {

        throw new Error("Invalid refresh token");

    }

}

module.exports = {
    register,
    login,
    refresh
};