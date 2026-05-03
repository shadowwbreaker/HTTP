const fs = require("fs");
const aiService = require("./aiService");

async function analyzeReference(imagePath) {

    const image = fs.readFileSync(imagePath, { encoding: "base64" });

    const prompt = `
Analyze this website design.

Extract:

1. layout sections
2. color palette
3. typography
4. spacing system
5. components

Return JSON:

{
 "layout": [],
 "colors": [],
 "fonts": [],
 "radius": "",
 "shadows": "",
 "spacing": "",
 "components":[]
}
`;

    const result = await aiService.vision(prompt, image);

    try {
        return JSON.parse(result);
    } catch {
        throw new Error("Invalid reference analysis JSON");
    }

}

module.exports = {
    analyzeReference
};