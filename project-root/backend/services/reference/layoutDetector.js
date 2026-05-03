const openai = require("../ai/providers/openaiProvider");
const gemini = require("../ai/providers/geminiProvider");

async function detectLayout({ visionData, userId }) {

    const prompt = `
Analyze webpage layout.

Input description:
${JSON.stringify(visionData)}

Detect layout structure.

Return JSON array:

[
 { "type":"navbar" },
 { "type":"hero" },
 { "type":"features" },
 { "type":"pricing" },
 { "type":"testimonials" },
 { "type":"faq" },
 { "type":"cta" },
 { "type":"footer" }
]

Return JSON only.
`;

    let text;

    try {

        text = await openai.generateText({
            prompt,
            userId
        });

    } catch (err) {

        text = await gemini.generateText({
            prompt,
            userId
        });

    }

    return JSON.parse(text);

}

module.exports = {
    detectLayout
};