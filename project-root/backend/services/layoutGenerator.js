const aiService = require("./aiService");

async function generateLayout(prompt) {

    const systemPrompt = `
Generate website layout structure.

Allowed sections:

navbar
hero
features
pricing
testimonials
faq
cta
footer

Return JSON array only.

Example:
["navbar","hero","features","cta","footer"]
`;

    const response = await aiService.ask(systemPrompt + prompt);

    try {
        return JSON.parse(response);
    } catch (e) {
        throw new Error("Invalid layout JSON from AI");
    }

}

module.exports = {
    generateLayout
};