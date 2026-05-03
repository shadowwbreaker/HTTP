const wireframeParser =
require("./wireframeVisionParser");

const sectionMapper =
require("./wireframeSectionMapper");

async function importWireframe({
    imagePath,
    userId
}) {

    const visionData =
        await wireframeParser.parseWireframe({
            imagePath,
            userId
        });

    const layout =
        await sectionMapper.mapSections({
            visionData,
            userId
        });

    return {
        layout,
        rawVision: visionData
    };

}

module.exports = {
    importWireframe
};