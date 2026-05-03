const openai = require("../ai/providers/openaiProvider");

async function improveUX({ layout, content, userId }) {

    const prompt = `
You are a UX optimization expert.

Improve the website structure.

Layout:
${JSON.stringify(layout)}

Content:
${JSON.stringify(content)}

Goals:

- improve conversion
- improve user flow
- improve section order

Return improved layout JSON:

[
 { "type":"navbar" },
 { "type":"hero" },
 { "type":"features" },
 { "type":"testimonials" },
 { "type":"pricing" },
 { "type":"faq" },
 { "type":"cta" },
 { "type":"footer" }
]
`;

    const text =
        await openai.generateText({
            prompt,
            userId
        });

    return JSON.parse(text);

}

module.exports = {
    improveUX
};