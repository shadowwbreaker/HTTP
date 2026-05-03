const { verifyAccessToken } = require("../auth/jwtService");

function authMiddleware(req, res, next) {

    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({
            error: "Authorization header missing"
        });
    }

    const parts = header.split(" ");

    if (parts.length !== 2) {
        return res.status(401).json({
            error: "Invalid authorization header"
        });
    }

    const token = parts[1];

    try {

        const payload = verifyAccessToken(token);

        req.user = {
            id: payload.userId,
            email: payload.email
        };

        next();

    } catch (err) {

        return res.status(401).json({
            error: "Invalid or expired token"
        });

    }
}

module.exports = authMiddleware;