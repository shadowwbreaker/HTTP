// backend/services/similarityController.js

function applySimilarity(design, similarity) {

  const level = normalize(similarity);

  const tokens = modifyTokens(design.tokens, level);
  const layout = modifyLayout(design.layout, level);
  const components = modifyComponents(design.components, level);

  return {
    tokens,
    layout,
    components
  };

}

function normalize(similarity) {

  const s = Number(similarity);

  if (s < 0) return 0;
  if (s > 100) return 1;

  return s / 100;

}

function modifyTokens(tokens, similarity) {

  if (similarity >= 0.8) return tokens;

  const modified = { ...tokens };

  if (similarity < 0.5) {

    modified.primaryColor = randomizeColor(tokens.primaryColor);

  }

  return modified;

}

function modifyLayout(layout, similarity) {

  if (similarity >= 0.8) return layout;

  const sections = [...layout.sections];

  if (similarity < 0.6) {

    shuffle(sections);

  }

  return {
    sections
  };

}

function modifyComponents(components, similarity) {

  if (similarity >= 0.8) return components;

  const result = [...components];

  if (similarity < 0.5) {

    result.push("CTA");

  }

  return result;

}

function shuffle(arr) {

  for (let i = arr.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [arr[i], arr[j]] = [arr[j], arr[i]];

  }

}

function randomizeColor(hex) {

  const num = parseInt(hex.replace("#", ""), 16);

  const r = (num >> 16) + randOffset();
  const g = ((num >> 8) & 0x00FF) + randOffset();
  const b = (num & 0x0000FF) + randOffset();

  return "#" + (
    (1 << 24) +
    (clamp(r) << 16) +
    (clamp(g) << 8) +
    clamp(b)
  ).toString(16).slice(1);

}

function randOffset() {

  return Math.floor(Math.random() * 30) - 15;

}

function clamp(v) {

  return Math.max(0, Math.min(255, v));

}

module.exports = {
  applySimilarity
};