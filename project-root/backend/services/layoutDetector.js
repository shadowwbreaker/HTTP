const aiService = require("./aiService");

const ALLOWED_LAYOUT = [
    "navbar",
    "hero",
    "features",
    "testimonials",
    "pricing",
    "faq",
    "cta",
    "footer"
];

async function detect(reference) {

    const response = await aiService.callModel({

        system: "You detect website layout structure",

        prompt: `
Detect page structure from this design reference.

Allowed sections:
${ALLOWED_LAYOUT.join(", ")}

Return JSON array example:

["navbar","hero","features","pricing","footer"]

Reference:
${JSON.stringify(reference)}
`

    });

    try {

        const layout = JSON.parse(response);

        return layout.filter(section =>
            ALLOWED_LAYOUT.includes(section)
        );

    } catch {

        return ["navbar","hero","features","cta","footer"];

    }

}

module.exports = {
    detect
};