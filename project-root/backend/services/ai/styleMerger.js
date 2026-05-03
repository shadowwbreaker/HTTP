const OpenAI = require("openai")

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

async function mergeStyles(analyses) {

  const response = await client.chat.completions.create({
    model: "gpt-4.1",
    response_format: { type: "json_object" },

    messages: [
      {
        role: "system",
        content: `
You are a senior design system AI.

Merge multiple design systems into ONE consistent design profile.

Rules:
- resolve conflicts intelligently
- keep consistency
- prefer modern UI
- avoid duplicates

Return JSON:
{
 layout,
 components,
 designTokens,
 meta
}
`
      },
      {
        role: "user",
        content: JSON.stringify(analyses)
      }
    ]
  })

  return JSON.parse(response.choices[0].message.content)

}

module.exports = {
  mergeStyles
}