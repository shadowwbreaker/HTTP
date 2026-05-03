const aiProvider = require("./aiProvider");

async function callModel(model, prompt) {

  const [provider] = model.split(":");

  if (provider === "openai") {
    return aiProvider.callOpenAI(prompt);
  }

  if (provider === "anthropic") {
    return aiProvider.callAnthropic(prompt);
  }

  if (provider === "gemini") {
    return aiProvider.callGemini(prompt);
  }

  throw new Error("UNKNOWN_MODEL");

}

module.exports = callModel;