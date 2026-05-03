const { z } = require("zod");

const generateSiteSchema = z.object({

  body: z.object({

    prompt: z.string().min(10).max(2000),

    referenceUrl: z.string()
      .url()
      .optional(),

    style: z.enum([
      "modern",
      "minimal",
      "corporate",
      "startup"
    ]).optional()

  })

});

module.exports = generateSiteSchema;