const BillingSubscription = require("../models/BillingSubscription");
const GenerationUsage = require("../models/GenerationUsage");
const { getPlan } = require("../billing/plans");

async function getUserPlan(userId) {

    const sub = await BillingSubscription.findByUser(userId);

    const planName = sub?.plan || "FREE";

    return getPlan(planName);
}

async function subscribe(userId, planName, stripeId) {

    const sub = await BillingSubscription.create({
        userId,
        plan: planName,
        stripeId
    });

    return sub;
}

async function trackUsage({ userId, tokens, provider, cost }) {

    await GenerationUsage.track({
        userId,
        tokens,
        provider,
        cost
    });

}

module.exports = {
    getUserPlan,
    subscribe,
    trackUsage
};