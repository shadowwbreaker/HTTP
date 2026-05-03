const JOB_TYPES = {
  GENERATION: "generation",
  BUILD: "build",
  AI: "ai",
  REFERENCE: "reference",
  FIGMA: "figma",
  DEAD_LETTER: "dead-letter"
};

const JOB_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  FAILED: "failed",
  COMPLETED: "completed"
};

module.exports = {
  JOB_TYPES,
  JOB_STATUS
};