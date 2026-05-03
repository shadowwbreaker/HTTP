const aiService = require("./aiService");
const { validateLayout } = require("../components/layoutValidator");
const { matchLayout } = require("../components/componentMatcher");
const { renderComponent } = require("../components/componentRenderer");
const logger = require("../core/logger");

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

/**
 * Unified Layout Service
 * Provides single pipeline: layout → component mapping → assembly
 */
class LayoutService {
    /**
     * Generate layout from prompt
     * @param {string} prompt - User prompt for layout generation
     * @returns {Promise<Array>} - Array of section types
     */
    async generateLayout(prompt) {
        const systemPrompt = `
Generate website layout structure.

Allowed sections:
${ALLOWED_LAYOUT.join(", ")}

Return JSON array only.

Example:
["navbar","hero","features","cta","footer"]
`;

        try {
            const response = await aiService.ask(systemPrompt + prompt);
            const layout = JSON.parse(response);

            // Validate and filter allowed sections
            return layout.filter(section => ALLOWED_LAYOUT.includes(section));
        } catch (error) {
            logger.error(`Layout generation failed: ${error.message}`);
            // Fallback to default layout
            return ["navbar", "hero", "features", "cta", "footer"];
        }
    }

    /**
     * Detect layout from reference
     * @param {Object} reference - Design reference object
     * @returns {Promise<Array>} - Array of section types
     */
    async detectLayout(reference) {
        try {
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

            const layout = JSON.parse(response);
            return layout.filter(section => ALLOWED_LAYOUT.includes(section));
        } catch (error) {
            logger.error(`Layout detection failed: ${error.message}`);
            // Fallback to default layout
            return ["navbar", "hero", "features", "cta", "footer"];
        }
    }

    /**
     * Validate and match layout components
     * @param {Array} layout - Raw layout array
     * @returns {Array} - Validated and matched layout
     */
    validateAndMatchLayout(layout) {
        const validated = validateLayout(layout);
        return matchLayout(validated);
    }

    /**
     * Assemble complete site from layout and content
     * @param {Array} layout - Layout sections
     * @param {Object} content - Content for each section
     * @param {Object} tokens - Design tokens
     * @returns {string} - Complete HTML
     */
    assembleSite(layout, content = {}, tokens = {}) {
        const matched = this.validateAndMatchLayout(layout);

        const body = matched
            .map(section => {
                const sectionContent = content[section.type] || {};
                return renderComponent(section.type, sectionContent);
            })
            .join("\n");

        const style = `
<style>
body{
font-family:${tokens?.typography?.fontFamily || "Arial"};
margin:0;
padding:0;
}
button{
padding:12px 20px;
border:none;
background:#111;
color:white;
cursor:pointer;
}
</style>
`;

        return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
${style}
</head>
<body>
${body}
</body>
</html>
`;
    }

    /**
     * Complete layout pipeline: generate → validate → assemble
     * @param {string} prompt - User prompt
     * @param {Object} content - Section content
     * @param {Object} tokens - Design tokens
     * @returns {Promise<Object>} - Standardized layout result
     */
    async generateCompleteLayout(prompt, content = {}, tokens = {}) {
        try {
            // Step 1: Generate layout
            const layout = await this.generateLayout(prompt);

            // Step 2: Validate and match components
            const matchedLayout = this.validateAndMatchLayout(layout);

            // Step 3: Assemble site
            const html = this.assembleSite(layout, content, tokens);

            // Return standardized output
            return {
                sections: layout,
                structure: matchedLayout,
                metadata: {
                    generatedAt: new Date().toISOString(),
                    sectionsCount: layout.length,
                    hasNavbar: layout.includes("navbar"),
                    hasFooter: layout.includes("footer")
                },
                html: html
            };
        } catch (error) {
            logger.error(`Complete layout pipeline failed: ${error.message}`);
            throw new Error(`Layout generation failed: ${error.message}`);
        }
    }
}

module.exports = new LayoutService();