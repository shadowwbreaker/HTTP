const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function generateDesignTokens({ prompt, references, userId }) {

    const referenceData = references
        .map(r => JSON.stringify(r.analysis || {}))
        .join("\n");

    const aiPrompt = `
You are a professional web design system generator.

User prompt:
${prompt}

Reference designs:
${referenceData}

Generate a JSON design token system with:

colors
typography
spacing
borderRadius
shadows

Return valid JSON only.
`;

    let text;

    try {

        text = await openai.generateText({
            prompt: aiPrompt,
            userId
        });

    } catch (e) {

        text = await anthropic.generateText({
            prompt: aiPrompt,
            userId
        });

    }

    const json = JSON.parse(text);

    return json;

}

module.exports = {
    generateDesignTokens
};