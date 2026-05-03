const cached = require("../cache/cacheWrapper");
const hash = require("../../utils/hashGenerator");

const { referenceKey } = require("../cache/cacheKeys");

const analyzeReferenceAI = require("../ai/referenceAI");

async function analyzeReference(url) {

  const referenceHash = hash(url);

  const key = referenceKey(referenceHash);

  return cached(

    key,

    async () => {

      return analyzeReferenceAI.analyze(url);

    },

    172800

  );

}

module.exports = {
  analyzeReference
};