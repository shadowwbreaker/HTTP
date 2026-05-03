const billingService = require("../services/billingService");
const limiter = require("../billing/generationLimiter");

async function getPlan(req, res, next) {

    try {

        const userId = req.user.id;

        const plan = await billingService.getUserPlan(userId);

        res.json(plan);

    } catch (err) {

        next(err);

    }

}

async function getUsage(req, res, next) {

    try {

        const userId = req.user.id;

        const usage = await limiter.getCurrentUsage(userId);

        res.json({
            usage
        });

    } catch (err) {

        next(err);

    }

}

async function checkGeneration(req, res, next) {

    try {

        const userId = req.user.id;

        const result = await limiter.canGenerate(userId);

        res.json(result);

    } catch (err) {

        next(err);

    }

}

module.exports = {
    getPlan,
    getUsage,
    checkGeneration
};