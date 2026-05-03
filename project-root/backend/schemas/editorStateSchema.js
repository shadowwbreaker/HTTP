const { z } = require("zod")

const componentSchema = z.object({
  id: z.string(),
  type: z.string(),
  props: z.record(z.any())
})

const sectionSchema = z.object({
  id: z.string(),
  type: z.string(),
  components: z.array(componentSchema)
})

const layoutSchema = z.object({
  sections: z.array(sectionSchema)
})

const editorStateSchema = z.object({
  projectId: z.string(),
  layout: layoutSchema,
  updatedAt: z.number()
})

module.exports = editorStateSchema