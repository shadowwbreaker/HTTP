const { z } = require("zod")

const designProfileSchema = z.object({
  layout: z.object({
    sections: z.array(z.string())
  }),

  components: z.array(
    z.object({
      type: z.string(),
      props: z.record(z.any())
    })
  ),

  designTokens: z.object({
    colors: z.object({
      primary: z.string(),
      secondary: z.string(),
      background: z.string(),
      text: z.string()
    }),

    typography: z.object({
      fontFamily: z.string(),
      headings: z.string(),
      body: z.string()
    }),

    spacing: z.object({
      base: z.number(),
      scale: z.array(z.number())
    })
  },

  meta: z.object({
    sources: z.number(),
    strategy: z.string()
  })
})

module.exports = designProfileSchema