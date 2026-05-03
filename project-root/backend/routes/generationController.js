const { generationQueue } = require("../queue/queue");

const {
  checkGenerationAvailable,
  incrementGeneration
} = require("../billing/generationLimiter");

async function generateSite(req, res) {

  try {

    const userId = req.user.id;

    const check = await checkGenerationAvailable(userId);

    if (!check.allowed) {

      return res.status(403).json({
        error: "generation limit reached",
        used: check.used,
        limit: check.limit
      });

    }

    const { projectId, prompt, reference } = req.body;

    const job = await generationQueue.add("generate-site", {
      projectId,
      prompt,
      reference
    });

    await incrementGeneration(userId);

    res.json({
      jobId: job.id,
      status: "queued"
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: "generation failed"
    });

  }

}

module.exports = {
  generateSite
};