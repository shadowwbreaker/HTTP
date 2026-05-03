// backend/services/wireframeVisionParser.js

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function parseWireframe(imageUrl) {

  const response = await client.chat.completions.create({

    model: "gpt-4o",

    messages: [

      {
        role: "system",
        content: `
You are a UX wireframe analyzer.

Analyze a wireframe image and extract layout structure.

Return JSON format:

{
 "sections": [
   { "type": "navbar" },
   { "type": "hero" },
   { "type": "features" },
   { "type": "pricing" },
   { "type": "footer" }
 ]
}
`
      },

      {
        role: "user",
        content: [
          { type: "text", text: "Analyze this wireframe" },
          {
            type: "image_url",
            image_url: {
              url: imageUrl
            }
          }
        ]
      }

    ]

  });

  const content = response.choices[0].message.content;

  return JSON.parse(content);

}

module.exports = {
  parseWireframe
};