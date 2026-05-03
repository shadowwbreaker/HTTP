const openai = require("../ai/providers/openaiProvider");
const anthropic = require("../ai/providers/anthropicProvider");

async function extractTokens({ visionData, userId }) {

    const prompt = `
You are a design system extractor.

Analyze UI design description and extract design tokens.

Input:
${JSON.stringify(visionData)}

Return JSON:

{
 "colors":{
   "primary":"",
   "secondary":"",
   "background":"",
   "text":""
 },
 "typography":{
   "fontFamily":"",
   "headingWeight":"",
   "bodyWeight":""
 },
 "spacing":{
   "section":"",
   "container":""
 },
 "borderRadius":"",
 "shadow":""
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

    return JSON.parse(text);

}

module.exports = {
    extractTokens
};