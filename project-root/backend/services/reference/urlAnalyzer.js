const screenshotService = require("./screenshotService");
const referenceAnalyzer = require("./referenceAnalyzer");

function validateURL(url) {

    try {

        const parsed = new URL(url);

        if (!["http:", "https:"].includes(parsed.protocol)) {
            throw new Error("Invalid protocol");
        }

        return parsed.href;

    } catch (err) {

        throw new Error("Invalid URL provided");

    }

}

async function analyzeURL({ url, userId }) {

    const validatedURL =
        validateURL(url);

    const screenshot =
        await screenshotService.captureScreenshot(
            validatedURL
        );

    const analysis =
        await referenceAnalyzer.analyzeReference({
            imagePath: screenshot.path,
            userId
        });

    return {
        url: validatedURL,
        screenshot: screenshot.filename,
        analysis
    };

}

module.exports = {
    analyzeURL
};