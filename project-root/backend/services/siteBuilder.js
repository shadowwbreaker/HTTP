const fs = require("fs");
const path = require("path");
const storageService = require("./storage/uploadService");
const logger = require("../core/logger");
const AppError = require("../core/AppError");

function buildSite({ layout, components, content, designTokens }) {
    const site = {
        tokens: designTokens,
        sections: []
    };

    layout.forEach(section => {
        site.sections.push({
            type: section,
            component: components[section],
            content: content[section] || {}
        });
    });

    return site;
}

async function buildAndStoreSite(generationId, { layout, components, content, designTokens }) {
    try {
        // Step 1: Build the site structure
        const site = buildSite({ layout, components, content, designTokens });

        // Step 2: Generate HTML content
        const htmlContent = generateHtmlContent(site);
        const cssContent = generateCssContent(site);
        const jsContent = generateJsContent(site);

        // Step 3: Write files to temp storage
        storageService.writeTempFile(generationId, 'index.html', htmlContent);
        storageService.writeTempFile(generationId, 'styles.css', cssContent);
        storageService.writeTempFile(generationId, 'script.js', jsContent);

        // Step 4: Store additional assets if any
        if (site.tokens?.assets) {
            await storeAssets(generationId, site.tokens.assets);
        }

        logger.info(`Site built and stored in temp for generation ${generationId}`);

        return {
            site,
            storagePath: storageService.getTempGenerationPath(generationId)
        };

    } catch (error) {
        logger.error(`Failed to build and store site for generation ${generationId}: ${error.message}`);
        throw new AppError(`Site building failed: ${error.message}`, 500);
    }
}

async function finalizeSiteStorage(generationId) {
    try {
        // Finalize storage (move from temp to final location)
        const finalPath = storageService.finalizeGenerationStorage(generationId);

        // Validate the final files
        await storageService.validateGenerationFiles(generationId);

        logger.info(`Site storage finalized for generation ${generationId}`);
        return finalPath;

    } catch (error) {
        logger.error(`Failed to finalize site storage for generation ${generationId}: ${error.message}`);
        throw new AppError(`Site storage finalization failed: ${error.message}`, 500);
    }
}

async function cleanupSiteStorage(generationId) {
    try {
        // Clean up temp storage
        storageService.cleanupTempStorage(generationId);
        logger.info(`Site storage cleaned up for generation ${generationId}`);

    } catch (error) {
        logger.error(`Failed to cleanup site storage for generation ${generationId}: ${error.message}`);
        // Non-critical error, continue execution
    }
}

function generateHtmlContent(site) {
    // Generate HTML from site structure
    const sectionsHtml = site.sections.map(section => `
        <section class="${section.type}">
            <div class="container">
                ${generateComponentHtml(section.component, section.content)}
            </div>
        </section>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${site.tokens?.title || 'AI Generated Website'}</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    ${sectionsHtml}
    <script src="script.js"></script>
</body>
</html>`;
}

function generateCssContent(site) {
    // Generate CSS from design tokens and components
    const css = `
/* Base Styles */
body {
    font-family: ${site.tokens?.fontFamily || 'Arial, sans-serif'};
    margin: 0;
    padding: 0;
    color: ${site.tokens?.textColor || '#333'};
    background-color: ${site.tokens?.backgroundColor || '#fff'};
}

/* Component Styles */
${site.sections.map(section => `
.${section.type} {
    padding: ${site.tokens?.sectionPadding || '60px 0'};
    background-color: ${section.component?.backgroundColor || 'transparent'};
}

.${section.type} h2 {
    color: ${section.component?.titleColor || site.tokens?.textColor || '#333'};
    font-size: ${section.component?.titleSize || '2rem'};
}
`).join('')}

/* Responsive Styles */
@media (max-width: 768px) {
    ${site.sections.map(section => `
    .${section.type} {
        padding: ${site.tokens?.mobileSectionPadding || '30px 0'};
    }
    `).join('')}
}
`;

    return css;
}

function generateJsContent(site) {
    // Generate basic JavaScript for the site
    return `
// Site Initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('AI Generated Website Loaded');

    // Add any component-specific JavaScript
    ${site.sections.map(section => `
    // ${section.type} component initialization
    ${section.component?.js || ''}
    `).join('')}
});
`;
}

function generateComponentHtml(component, content) {
    // Generate HTML for a component based on its type
    switch (component?.type) {
        case 'hero':
            return `
                <h1>${content.title || 'Welcome'}</h1>
                <p class="subtitle">${content.subtitle || 'AI Generated Website'}</p>
                <a href="${content.ctaLink || '#'}" class="cta-button">${content.ctaText || 'Get Started'}</a>
            `;

        case 'features':
            return `
                <h2>${content.title || 'Our Features'}</h2>
                <div class="features-grid">
                    ${content.items?.map(item => `
                        <div class="feature-item">
                            <h3>${item.title}</h3>
                            <p>${item.description}</p>
                        </div>
                    `).join('') || ''}
                </div>
            `;

        case 'about':
            return `
                <h2>${content.title || 'About Us'}</h2>
                <div class="about-content">
                    <p>${content.description || 'We are an AI-powered website builder.'}</p>
                </div>
            `;

        default:
            return `
                <h2>${content.title || 'Section'}</h2>
                <p>${content.description || 'AI Generated Content'}</p>
            `;
    }
}

async function storeAssets(generationId, assets) {
    try {
        if (!assets || !Array.isArray(assets)) return;

        for (const asset of assets) {
            if (asset.content && asset.fileName) {
                storageService.writeTempFile(generationId, asset.fileName, asset.content);
            }
        }

    } catch (error) {
        logger.error(`Failed to store assets for generation ${generationId}: ${error.message}`);
        throw new AppError(`Asset storage failed: ${error.message}`, 500);
    }
}

module.exports = {
    buildSite,
    buildAndStoreSite,
    finalizeSiteStorage,
    cleanupSiteStorage
};
