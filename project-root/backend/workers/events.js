const generationWorker = require("./generationWorker");

generationWorker.on("completed", job => {

  console.log("Job completed", job.id);

});

generationWorker.on("failed", (job, err) => {

  console.error("Job failed", job.id, err.message);

});

generationWorker.on("error", err => {

  console.error("Worker error", err);

});