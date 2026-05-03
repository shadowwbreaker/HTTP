// backend/services/designImprovement/designImprovementEngine.js

const { harmonizeColors } = require("./colorHarmonizer");
const { optimizeTypography } = require("./typographyOptimizer");
const { optimizeSpacing } = require("./spacingOptimizer");
const { improveUX } = require("./uxImprover");

function improveDesign(design) {

  let tokens = design.tokens;
  let layout = design.layout;

  tokens = harmonizeColors(tokens);

  tokens = optimizeTypography(tokens);

  tokens = optimizeSpacing(tokens);

  layout = improveUX(layout);

  return {
    tokens,
    layout,
    components: design.components
  };

}

module.exports = {
  improveDesign
};