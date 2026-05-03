const cached = require("../cache/cacheWrapper");
const hash = require("../../utils/hashGenerator");

const { layoutKey } = require("../cache/cacheKeys");

const aiLayoutGenerator = require("../ai/layoutAI");

async function generateLayout(prompt) {

  const layoutHash = hash(prompt);

  const key = layoutKey(layoutHash);

  return cached(

    key,

    async () => {

      return aiLayoutGenerator.generate(prompt);

    },

    86400

  );

}

module.exports = {
  generateLayout
};