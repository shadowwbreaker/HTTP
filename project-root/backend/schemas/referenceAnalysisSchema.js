const { z } = require("zod")

const colorSchema = z.object({
  primary: z.string(),
  secondary: z.string(),
  background: z.string(),
  text: z.string()
})

const typographySchema = z.object({
  fontFamily: z.string(),
  headings: z.string(),
  body: z.string()
})

const spacingSchema = z.object({
  base: z.number(),
  scale: z.array(z.number())
})

const componentSchema = z.object({
  type: z.string(),
  props: z.record(z.any())
})

const layoutSchema = z.object({
  sections: z.array(z.string())
})

const designTokensSchema = z.object({
  colors: colorSchema,
  typography: typographySchema,
  spacing: spacingSchema
})

const referenceAnalysisSchema = z.object({
  layout: layoutSchema,
  components: z.array(componentSchema),
  designTokens: designTokensSchema
})

module.exports = referenceAnalysisSchema