const authService = require("./authService");

async function signup(req, res) {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password required"
            });
        }

        const user = await authService.createUser(email, password);

        res.json({
            user
        });

    } catch (err) {

        res.status(400).json({
            error: err.message
        });

    }
}

async function login(req, res) {
    try {

        const { email, password } = req.body;

        const tokens = await authService.loginUser(email, password);

        res.json(tokens);

    } catch (err) {

        res.status(401).json({
            error: err.message
        });

    }
}

async function refresh(req, res) {

    try {

        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                error: "Refresh token required"
            });
        }

        const token = await authService.refreshAccessToken(refreshToken);

        res.json(token);

    } catch (err) {

        res.status(401).json({
            error: err.message
        });

    }
}

async function logout(req, res) {

    try {

        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                error: "Refresh token required"
            });
        }

        await authService.logout(refreshToken);

        res.json({
            success: true
        });

    } catch (err) {

        res.status(400).json({
            error: err.message
        });

    }
}

module.exports = {
    signup,
    login,
    refresh,
    logout
};