const Reference = require("../../models/Reference");
const Project = require("../../models/Project");
const Site = require("../../models/Site");

const designTokens = require("./designTokenGenerator");
const layoutGen = require("./layoutGenerator");
const previewGen = require("./previewGenerator");

const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function generateContent({ prompt, layout, tokens, userId }) {

    const aiPrompt = `
Generate content for website sections.

User prompt:
${prompt}

Layout:
${JSON.stringify(layout)}

Design tokens:
${JSON.stringify(tokens)}

Return JSON where keys are section types.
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

async function getReferences(userId) {

    const refs = await Reference.findByUser(userId);

    return refs || [];

}

async function runGeneration({ userId, projectId, prompt }) {

    const references = await getReferences(userId);

    const tokens =
        await designTokens.generateDesignTokens({
            prompt,
            references,
            userId
        });

    const layout =
        await layoutGen.generateLayout({
            prompt,
            tokens,
            userId
        });

    const content =
        await generateContent({
            prompt,
            layout,
            tokens,
            userId
        });

    const previewHTML =
        previewGen.generatePreviewHTML({
            layout,
            content,
            tokens
        });

    const site = await Site.create({
        projectId,
        layout,
        content,
        exportPath: null
    });

    return {
        siteId: site.id,
        previewHTML,
        tokens,
        layout,
        content
    };

}

module.exports = {
    runGeneration
};