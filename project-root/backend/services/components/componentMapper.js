const cached = require("../cache/cacheWrapper");
const hash = require("../../utils/hashGenerator");

const { componentKey } = require("../cache/cacheKeys");

const componentAI = require("../ai/componentMapperAI");

async function mapComponents(layout) {

  const promptHash = hash(layout);

  const key = componentKey(promptHash);

  return cached(

    key,

    async () => {

      return componentAI.map(layout);

    },

    86400

  );

}

module.exports = {
  mapComponents
};