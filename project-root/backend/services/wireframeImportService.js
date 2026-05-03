// backend/services/wireframeImportService.js

const { parseWireframe } = require("./wireframeVisionParser");
const { mapWireframeSections } = require("./wireframeSectionMapper");

async function importWireframe(imageUrl) {

  const rawLayout = await parseWireframe(imageUrl);

  const layout = mapWireframeSections(rawLayout);

  return {
    layout,
    raw: rawLayout
  };

}

module.exports = {
  importWireframe
};