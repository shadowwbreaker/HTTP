const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function generateFAQ({ prompt, userId }) {

    const aiPrompt = `
Generate FAQ section for a website.

User request:
${prompt}

Return JSON:

{
"title":"FAQ",
"items":[
{ "question":"", "answer":"" },
{ "question":"", "answer":"" },
{ "question":"", "answer":"" },
{ "question":"", "answer":"" }
]
}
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
    generateFAQ
};