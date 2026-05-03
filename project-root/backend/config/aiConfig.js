module.exports = {

  timeout: 30000,

  maxRetries: 3,

  retryBaseDelay: 500,

  maxResponseSize: 100000,

  tokenLimits: {
    openai: 6000,
    anthropic: 6000,
    gemini: 6000
  },

  fallbackModels: [
    "openai:gpt-4o",
    "anthropic:claude-3-sonnet",
    "gemini:gemini-pro"
  ]

};