const OpenAI = require("openai")

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

async function analyzeWithVision(input) {

  const response = await client.chat.completions.create({
    model: "gpt-4.1",
    response_format: { type: "json_object" },

    messages: [
      {
        role: "system",
        content: `
You are a senior UI/UX AI.

Extract structured design system from input.

Return strictly JSON:
{
 layout,
 components,
 designTokens
}
`
      },
      {
        role: "user",
        content: input
      }
    ]
  })

  return JSON.parse(response.choices[0].message.content)

}

module.exports = {
  analyzeWithVision
}