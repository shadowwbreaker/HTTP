const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function detectComponents({ visionData, userId }) {

    const prompt = `
You are a UI component detector.

Analyze webpage screenshot description.

Input:
${JSON.stringify(visionData)}

Detect components.

Return JSON:

{
 "navbar": true,
 "hero": true,
 "features": true,
 "pricing": false,
 "testimonials": true,
 "faq": false,
 "cta": true,
 "footer": true
}
`;

    let text;

    try {

        text = await openai.generateText({
            prompt,
            userId
        });

    } catch (err) {

        text = await anthropic.generateText({
            prompt,
            userId
        });

    }

    return JSON.parse(text);

}

module.exports = {
    detectComponents
};