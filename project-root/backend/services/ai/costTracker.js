const GenerationUsage = require("../../models/GenerationUsage");

const pricing = {

    openai: {
        input: 0.000005,
        output: 0.000015
    },

    anthropic: {
        input: 0.000008,
        output: 0.000024
    },

    gemini: {
        input: 0.000002,
        output: 0.000006
    }

};

function calculateCost(provider, inputTokens, outputTokens) {

    const p = pricing[provider];

    if (!p) return 0;

    return (
        inputTokens * p.input +
        outputTokens * p.output
    );

}

async function trackUsage({ userId, provider, inputTokens, outputTokens }) {

    const cost = calculateCost(provider, inputTokens, outputTokens);

    await GenerationUsage.track({
        userId,
        tokens: inputTokens + outputTokens,
        provider,
        cost
    });

    return cost;

}

module.exports = {
    trackUsage,
    calculateCost
};