const openai = require("../ai/providers/openaiProvider");

async function optimizeSpacing({ tokens, layout, userId }) {

    const prompt = `
You are a UX spacing specialist.

Optimize spacing for modern web UI.

Current tokens:
${JSON.stringify(tokens)}

Layout:
${JSON.stringify(layout)}

Return spacing tokens:

{
 "spacing":{
   "section":"",
   "container":"",
   "element":""
 }
}
`;

    const text =
        await openai.generateText({
            prompt,
            userId
        });

    const improved =
        JSON.parse(text);

    return {
        ...tokens,
        spacing: {
            ...tokens.spacing,
            ...improved.spacing
        }
    };

}

module.exports = {
    optimizeSpacing
};