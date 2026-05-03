const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");
const gemini = require("../ai/providers/geminiProvider");

const faqGenerator = require("./faqGenerator");

async function generateHero({ prompt, userId }) {

    const aiPrompt = `
Create hero section content.

User request:
${prompt}

Return JSON:

{
"title":"",
"subtitle":"",
"cta":""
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

async function generateFeatures({ prompt, userId }) {

    const aiPrompt = `
Generate website features section.

User request:
${prompt}

Return JSON:

{
"title":"Features",
"items":[
{ "title":"", "text":"" },
{ "title":"", "text":"" },
{ "title":"", "text":"" }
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

        text = await gemini.generateText({
            prompt: aiPrompt,
            userId
        });

    }

    return JSON.parse(text);

}

async function generatePricing({ prompt, userId }) {

    const aiPrompt = `
Generate pricing plans for a website.

User request:
${prompt}

Return JSON:

{
"title":"Pricing",
"plans":[
{
"name":"",
"price":"",
"description":""
},
{
"name":"",
"price":"",
"description":""
},
{
"name":"",
"price":"",
"description":""
}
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

async function generateCTA({ prompt, userId }) {

    const aiPrompt = `
Generate call to action section.

User request:
${prompt}

Return JSON:

{
"title":"",
"text":"",
"button":""
}
`;

    let text;

    try {

        text = await openai.generateText({
            prompt: aiPrompt,
            userId
        });

    } catch (err) {

        text = await gemini.generateText({
            prompt: aiPrompt,
            userId
        });

    }

    return JSON.parse(text);

}

async function generateContent({ prompt, layout, userId }) {

    const content = {};

    for (const section of layout) {

        if (section.type === "hero") {

            content.hero = await generateHero({
                prompt,
                userId
            });

        }

        if (section.type === "features") {

            content.features = await generateFeatures({
                prompt,
                userId
            });

        }

        if (section.type === "pricing") {

            content.pricing = await generatePricing({
                prompt,
                userId
            });

        }

        if (section.type === "cta") {

            content.cta = await generateCTA({
                prompt,
                userId
            });

        }

        if (section.type === "faq") {

            content.faq = await faqGenerator.generateFAQ({
                prompt,
                userId
            });

        }

    }

    return content;

}

module.exports = {
    generateContent,
    generateHero,
    generateFeatures,
    generatePricing,
    generateCTA
};