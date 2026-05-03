const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function mapSections({ visionData, userId }) {

    const prompt = `
You are a UX layout interpreter.

Input:
${JSON.stringify(visionData)}

Interpret wireframe layout and convert to website sections.

Available sections:

navbar
hero
features
pricing
testimonials
faq
cta
footer

Return JSON array:

[
 { "type":"navbar" },
 { "type":"hero" },
 { "type":"features" },
 { "type":"cta" },
 { "type":"footer" }
]

Return valid JSON only.
`;

    let text;

    try {

        text =
            await openai.generateText({
                prompt,
                userId
            });

    } catch (err) {

        text =
            await anthropic.generateText({
                prompt,
                userId
            });

    }

    return JSON.parse(text);

}

module.exports = {
    mapSections
};