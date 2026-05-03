const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function planContent({ prompt, layout, userId }) {

    const aiPrompt = `
You are a professional website content strategist.

User request:
${prompt}

Website layout:
${JSON.stringify(layout)}

Generate a structured content plan.

Return JSON where keys are section types.

Example:

{
 "hero": { "goal":"..." },
 "features": { "goal":"..." },
 "pricing": { "goal":"..." }
}

Return valid JSON only.
`;

    let text;

    try {

        text = await openai.generateText({
            prompt: aiPrompt,
            userId
        });

    } catch (err) {

        text = await anthropic.generateText({
            prompt: aiPrompt,
            userId
        });

    }

    return JSON.parse(text);

}

module.exports = {
    planContent
};