const aiService = require("./aiService");

async function extract(reference) {

    const response = await aiService.callModel({

        system: "You extract design tokens from design references",

        prompt: `
Analyze this design reference and extract design tokens.

Return JSON format:

{
 "primaryColor":"",
 "secondaryColor":"",
 "backgroundColor":"",
 "fontPrimary":"",
 "fontSecondary":"",
 "borderRadius":"",
 "shadowStyle":"",
 "spacingScale":""
}

Reference data:
${JSON.stringify(reference)}
`

    });

    try {

        return JSON.parse(response);

    } catch {

        return {
            primaryColor: "#4F46E5",
            secondaryColor: "#6366F1",
            backgroundColor: "#FFFFFF",
            fontPrimary: "Inter",
            fontSecondary: "Inter",
            borderRadius: "12px",
            shadowStyle: "soft",
            spacingScale: "8px"
        };

    }

}

module.exports = {
    extract
};