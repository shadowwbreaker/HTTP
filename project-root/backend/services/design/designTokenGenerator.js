const cached = require("../cache/cacheWrapper");
const hash = require("../../utils/hashGenerator");

const { designTokenKey } = require("../cache/cacheKeys");

const tokenAI = require("../ai/designTokenAI");

async function generateDesignTokens(styleConfig) {

  const promptHash = hash(styleConfig);

  const key = designTokenKey(promptHash);

  return cached(

    key,

    async () => {

      return tokenAI.generate(styleConfig);

    },

    86400

  );

}

module.exports = {
  generateDesignTokens
};