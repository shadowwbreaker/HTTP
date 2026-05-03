const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function optimizeTypography({ tokens, userId }) {

    const prompt = `
You are a typography expert.

Improve the typography system for readability and hierarchy.

Current tokens:
${JSON.stringify(tokens)}

Return typography tokens:

{
 "typography":{
   "fontFamily":"",
   "headingWeight":"",
   "bodyWeight":"",
   "lineHeight":"",
   "letterSpacing":""
 }
}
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

    const improved =
        JSON.parse(text);

    return {
        ...tokens,
        typography: {
            ...tokens.typography,
            ...improved.typography
        }
    };

}

module.exports = {
    optimizeTypography
};