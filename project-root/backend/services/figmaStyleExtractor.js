// backend/services/figmaStyleExtractor.js

function extractStyles(figmaFile) {

  const colors = [];
  const fonts = [];

  function traverse(node) {

    if (node.fills) {

      node.fills.forEach(fill => {

        if (fill.type === "SOLID" && fill.color) {

          const c = fill.color;

          const hex =
            "#" +
            ((1 << 24) +
              (Math.round(c.r * 255) << 16) +
              (Math.round(c.g * 255) << 8) +
              Math.round(c.b * 255))
              .toString(16)
              .slice(1);

          colors.push(hex);

        }

      });

    }

    if (node.style && node.style.fontFamily) {
      fonts.push(node.style.fontFamily);
    }

    if (node.children) {
      node.children.forEach(traverse);
    }

  }

  traverse(figmaFile.document);

  return {
    colors: [...new Set(colors)],
    typography: fonts[0] || "Inter"
  };

}

module.exports = {
  extractStyles
};