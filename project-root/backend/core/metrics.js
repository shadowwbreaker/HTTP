const client = require("prom-client");

const register = new client.Registry();

client.collectDefaultMetrics({
    register
});

// HTTP Metrics
const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP requests",
    labelNames: ["method", "route", "status"]
});

const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration",
    labelNames: ["method", "route", "status"],
    buckets: [0.1, 0.3, 0.5, 1, 2, 5]
});

// AI Metrics
const aiGenerationRequests = new client.Counter({
    name: "ai_generation_requests_total",
    help: "Total AI generation requests",
    labelNames: ["user_plan"]
});

const aiCost = new client.Gauge({
    name: "ai_cost_usd",
    help: "AI request cost in USD",
    labelNames: ["provider", "model", "user_plan"]
});

const aiDuration = new client.Histogram({
    name: "ai_duration_seconds",
    help: "AI processing time",
    labelNames: ["provider", "model"],
    buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60]
});

// Queue Metrics
const queueJobsTotal = new client.Counter({
    name: "queue_jobs_total",
    help: "Queue jobs processed",
    labelNames: ["queue_name", "status"]
});

const queueDepth = new client.Gauge({
    name: "queue_depth",
    help: "Current queue depth",
    labelNames: ["queue_name"]
});

const queueProcessingTime = new client.Histogram({
    name: "queue_processing_time_seconds",
    help: "Job processing time",
    labelNames: ["queue_name", "job_type"],
    buckets: [1, 5, 10, 30, 60, 120, 300, 600]
});

// Pipeline Metrics
const pipelineStepsTotal = new client.Counter({
    name: "pipeline_steps_total",
    help: "Pipeline step executions",
    labelNames: ["step_name", "status"]
});

const pipelineStepDuration = new client.Histogram({
    name: "pipeline_step_duration_seconds",
    help: "Pipeline step execution time",
    labelNames: ["step_name", "status"],
    buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 120, 300]
});

// Generation Metrics
const siteGenerationsTotal = new client.Counter({
    name: "site_generations_total",
    help: "Generated sites",
    labelNames: ["status", "user_plan"]
});

const generationDuration = new client.Histogram({
    name: "generation_duration_seconds",
    help: "Site generation duration",
    labelNames: ["status"],
    buckets: [10, 30, 60, 120, 300, 600, 1200, 1800]
});

// Error Metrics
const errorsTotal = new client.Counter({
    name: "errors_total",
    help: "Total application errors",
    labelNames: ["type", "source", "severity"]
});

const errorRate = new client.Gauge({
    name: "error_rate",
    help: "Error rate per minute",
    labelNames: ["error_type"]
});

// System Metrics
const systemHealth = new client.Gauge({
    name: "system_health",
    help: "System health status",
    labelNames: ["component"]
});

// Register all metrics
register.registerMetric(httpRequestsTotal);
register.registerMetric(httpRequestDuration);
register.registerMetric(aiGenerationRequests);
register.registerMetric(aiCost);
register.registerMetric(aiDuration);
register.registerMetric(queueJobsTotal);
register.registerMetric(queueDepth);
register.registerMetric(queueProcessingTime);
register.registerMetric(pipelineStepsTotal);
register.registerMetric(pipelineStepDuration);
register.registerMetric(siteGenerationsTotal);
register.registerMetric(generationDuration);
register.registerMetric(errorsTotal);
register.registerMetric(errorRate);
register.registerMetric(systemHealth);

async function getMetrics() {
    return register.metrics();
}

module.exports = {
    register,
    httpRequestsTotal,
    httpRequestDuration,
    aiGenerationRequests,
    aiCost,
    aiDuration,
    queueJobsTotal,
    queueDepth,
    queueProcessingTime,
    pipelineStepsTotal,
    pipelineStepDuration,
    siteGenerationsTotal,
    generationDuration,
    errorsTotal,
    errorRate,
    systemHealth,
    getMetrics
};
