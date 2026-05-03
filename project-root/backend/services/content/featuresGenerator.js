const ai = require("../ai/aiRouter");

async function generateFeatures(prompt) {

    const system = `
Generate product features for a marketing website.
Return JSON.
`;

    const userPrompt = `
Business:
${prompt}

Return JSON:

{
"items":[
{"title":"","text":""},
{"title":"","text":""},
{"title":"","text":""}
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
    generateFeatures
};