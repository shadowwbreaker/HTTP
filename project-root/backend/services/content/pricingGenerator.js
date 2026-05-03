const ai = require("../ai/aiRouter");

async function generatePricing(prompt) {

    const system = `
Generate SaaS pricing plans.
Return JSON.
`;

    const userPrompt = `
Business:
${prompt}

Return JSON:

{
"plans":[
{"name":"","price":"","features":[]},
{"name":"","price":"","features":[]},
{"name":"","price":"","features":[]}
]
}
`;

    const result = await ai.generate({
        system,
        prompt: userPrompt,
        modelPreference: "quality"
    });

    return JSON.parse(result);
}

module.exports = {
    generatePricing
};