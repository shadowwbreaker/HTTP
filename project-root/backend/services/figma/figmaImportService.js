const figmaService = require("./figmaService");
const frameExtractor = require("./figmaFrameExtractor");
const styleExtractor = require("./figmaStyleExtractor");
const layoutConverter = require("./figmaLayoutConverter");

async function importFigma({ figmaUrl }) {

    const file =
        await figmaService.getFile(figmaUrl);

    const frames =
        frameExtractor.extractFrames(file);

    const styles =
        styleExtractor.extractStyles(file);

    const layout =
        layoutConverter.convertFramesToLayout(frames);

    return {
        frames,
        styles,
        layout
    };

}

module.exports = {
    importFigma
};