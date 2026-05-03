// backend/services/figmaImportService.js

const { parseFigmaLink } = require("./figmaLinkParser");
const { getFile } = require("./figmaService");

const { extractFrames } = require("./figmaFrameExtractor");
const { extractStyles } = require("./figmaStyleExtractor");
const { convertFramesToLayout } = require("./figmaLayoutConverter");

async function importFigma(link) {

  const { fileKey } = parseFigmaLink(link);

  const figma = await getFile(fileKey);

  const frames = extractFrames(figma);

  const styles = extractStyles(figma);

  const layout = convertFramesToLayout(frames);

  return {
    tokens: styles,
    layout,
    raw: figma
  };

}

module.exports = {
  importFigma
};