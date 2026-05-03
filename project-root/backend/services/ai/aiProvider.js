const OpenAI = require("openai");
const Anthropic = require("@anthropic-ai/sdk");
const fetch = require("node-fetch");

const config = require("../../config/aiConfig");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function callOpenAI(prompt) {

  const response = await openai.chat.completions.create({

    model: "gpt-4o",

    messages: [
      { role: "user", content: prompt }
    ],

    max_tokens: config.tokenLimits.openai

  });

  return response.choices[0].message.content;

}

async function callAnthropic(prompt) {

  const response = await anthropic.messages.create({

    model: "claude-3-sonnet",

    max_tokens: config.tokenLimits.anthropic,

    messages: [
      { role: "user", content: prompt }
    ]

  });

  return response.content[0].text;

}

async function callGemini(prompt) {

  const response = await fetch(

    "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + process.env.GEMINI_API_KEY,

    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    }
  );

  const data = await response.json();

  return data.candidates[0].content.parts[0].text;

}

module.exports = {
  callOpenAI,
  callAnthropic,
  callGemini
};