const GenerationUsage = require("../models/GenerationUsage");
const BillingSubscription = require("../models/BillingSubscription");
const { getPlan } = require("./plans");
const { getDB } = require("../../config/db");

async function getCurrentUsage(userId) {

    const db = getDB();

    const result = await db.query(
        `
        SELECT COUNT(*) as total
        FROM generations
        WHERE user_id=$1
        AND created_at >= date_trunc('month', now())
        `,
        [userId]
    );

    return parseInt(result.rows[0].total, 10);
}

async function canGenerate(userId) {

    const subscription = await BillingSubscription.findByUser(userId);

    const planName = subscription?.plan || "FREE";

    const plan = getPlan(planName);

    const usage = await getCurrentUsage(userId);

    if (usage >= plan.generations) {

        return {
            allowed: false,
            limit: plan.generations,
            used: usage
        };

    }

    return {
        allowed: true,
        limit: plan.generations,
        used: usage
    };

}

module.exports = {
    canGenerate,
    getCurrentUsage
};