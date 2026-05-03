// backend/services/tokenFusion.js

function fuseTokens(references) {

  const colors = [];
  const fonts = [];

  references.forEach(ref => {

    if (!ref.tokens) return;

    if (ref.tokens.colors) {
      colors.push(...ref.tokens.colors);
    }

    if (ref.tokens.typography) {
      fonts.push(ref.tokens.typography);
    }

  });

  const uniqueColors = [...new Set(colors)];

  const font = fonts.length ? fonts[0] : "Inter";

  return {

    primaryColor: uniqueColors[0] || "#000000",

    palette: uniqueColors.slice(0,5),

    typography: font,

    borderRadius: "12px",

    spacing: "8px"

  };

}

module.exports = {
  fuseTokens
};