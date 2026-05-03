const express = require("express")
const { register } = require("../core/metrics")

const app = express()

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType)
  res.end(await register.metrics())
})

app.listen(9090, () => {
  console.log("Prometheus metrics server running on port 9090")
})

module.exports = app

// AI
const aiRequests = new client.Counter({
  name: "ai_requests_total",
  help: "Total AI requests",
  labelNames: ["provider", "model", "status"]
})

const aiDuration = new client.Histogram({
  name: "ai_duration_seconds",
  help: "AI processing time",
  labelNames: ["provider", "model"],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60]
})

const aiCost = new client.Gauge({
  name: "ai_cost_usd",
  help: "AI request cost in USD",
  labelNames: ["provider", "model"]
})

// Pipeline
const pipelineSteps = new client.Counter({
  name: "pipeline_steps_total",
  help: "Pipeline step executions",
  labelNames: ["step", "status"]
})

const pipelineStepDuration = new client.Histogram({
  name: "pipeline_step_duration_seconds",
  help: "Pipeline step execution time",
  labelNames: ["step", "status"],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 120, 300]
})

// Queue
const queueJobs = new client.Counter({
  name: "queue_jobs_total",
  help: "Total jobs processed",
  labelNames: ["queue", "type", "status"]
})

const queueDepth = new client.Gauge({
  name: "queue_depth",
  help: "Current queue depth",
  labelNames: ["queue", "status"]
})

const queueProcessingTime = new client.Histogram({
  name: "queue_processing_time_seconds",
  help: "Job processing time",
  labelNames: ["queue", "type"],
  buckets: [1, 5, 10, 30, 60, 120, 300, 600]
})

// Generation
const siteGenerations = new client.Counter({
  name: "site_generations_total",
  help: "Generated sites",
  labelNames: ["status", "user_type"]
})

const generationDuration = new client.Histogram({
  name: "generation_duration_seconds",
  help: "Site generation duration",
  labelNames: ["status"],
  buckets: [10, 30, 60, 120, 300, 600, 1200, 1800]
})

// Billing
const billingOperations = new client.Counter({
  name: "billing_operations_total",
  help: "Billing operations",
  labelNames: ["operation", "status"]
})

// Errors
const errors = new client.Counter({
  name: "errors_total",
  help: "Errors encountered",
  labelNames: ["type", "source", "severity"]
})

// System
const systemHealth = new client.Gauge({
  name: "system_health",
  help: "System health status",
  labelNames: ["component"]
})

// Register all metrics
register.registerMetric(httpRequestDuration)
register.registerMetric(aiRequests)
register.registerMetric(aiDuration)
register.registerMetric(aiCost)
register.registerMetric(pipelineSteps)
register.registerMetric(pipelineStepDuration)
register.registerMetric(queueJobs)
register.registerMetric(queueDepth)
register.registerMetric(queueProcessingTime)
register.registerMetric(siteGenerations)
register.registerMetric(generationDuration)
register.registerMetric(billingOperations)
register.registerMetric(errors)
register.registerMetric(systemHealth)

module.exports = {
  register,
  httpRequestDuration,
  aiRequests,
  aiDuration,
  aiCost,
  pipelineSteps,
  pipelineStepDuration,
  queueJobs,
  queueDepth,
  queueProcessingTime,
  siteGenerations,
  generationDuration,
  billingOperations,
  errors,
  systemHealth
}
