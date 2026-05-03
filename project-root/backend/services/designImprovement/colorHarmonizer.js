const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function harmonizeColors({ tokens, userId }) {

    const prompt = `
You are a professional UI designer.

Improve the color system while keeping brand identity.

Current tokens:
${JSON.stringify(tokens)}

Return improved color tokens:

{
 "colors":{
   "primary":"",
   "secondary":"",
   "background":"",
   "text":"",
   "accent":""
 }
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

    const improved = JSON.parse(text);

    return {
        ...tokens,
        colors: {
            ...tokens.colors,
            ...improved.colors
        }
    };

}

module.exports = {
    harmonizeColors
};