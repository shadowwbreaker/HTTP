// backend/services/figmaFrameExtractor.js

function extractFrames(figmaFile) {

  const frames = [];

  function traverse(node) {

    if (node.type === "FRAME") {

      frames.push({
        id: node.id,
        name: node.name,
        width: node.absoluteBoundingBox?.width,
        height: node.absoluteBoundingBox?.height
      });

    }

    if (node.children) {
      node.children.forEach(traverse);
    }

  }

  traverse(figmaFile.document);

  return frames;
}

module.exports = {
  extractFrames
};