const visionRouter = require("../ai/visionRouter");

async function parseWireframe({ imagePath, userId }) {

    const analysis =
        await visionRouter.analyzeImage({
            imagePath,
            userId
        });

    return analysis;

}

module.exports = {
    parseWireframe
};