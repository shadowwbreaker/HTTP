const ai = require("../ai/aiRouter");

async function generateHero(prompt) {

    const system = `
You generate hero sections for marketing websites.
Return JSON.
`;

    const userPrompt = `
Business:
${prompt}

Return JSON:

{
"title":"",
"subtitle":"",
"cta":""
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
    generateHero
};