const generationQueue = require("../../queues/generationQueue");

const jobId = require("../../utils/jobIdGenerator");

const config = require("../../config/queueConfig");

const addGenerationJob = require("../services/queue/generationProducer");

async function addGenerationJob(data) {

  const id = jobId(data);

  const job = await generationQueue.add(

    "generate-site",

    data,

    {
      jobId: id,

      priority: config.priorities.normal,

      timeout: config.jobTimeout
    }

  );

  return job;

}

generationQueue.add(

  "generate-site",

  data,

  {
    priority: 1
  }

);


async function generate(req, res) {

  const job = await addGenerationJob({

    prompt: req.body.prompt,
    userId: req.user.id

  });

  res.json({
    jobId: job.id
  });

}

module.exports = addGenerationJob;