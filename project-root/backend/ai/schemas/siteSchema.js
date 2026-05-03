const { z } = require("zod");

const componentSchema = z.object({

  type: z.string(),

  props: z.record(z.any())

});

const siteSchema = z.object({

  title: z.string(),

  description: z.string(),

  components: z.array(componentSchema)

});

module.exports = siteSchema;