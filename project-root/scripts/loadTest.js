const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const logger = require('../backend/core/logger');
const { register, httpRequestDuration, aiGenerationRequests, queueJobsTotal, errorsTotal } = require('../backend/core/metrics');

/**
 * Load Test Configuration
 */
const LOAD_TEST_CONFIG = {
  NUM_USERS: 1000,
  CONCURRENCY_LEVEL: 50, // Number of concurrent requests
  TEST_DURATION_MINUTES: 5,
  BASE_URL: 'http://localhost:3000',
  GENERATION_ENDPOINT: '/api/generate',
  PROMETHEUS_ENDPOINT: 'http://localhost:9090/metrics'
};

/**
 * Load Test Results Tracker
 */
class LoadTestResults {
  constructor() {
    this.totalRequests = 0;
    this.successfulRequests = 0;
    this.failedRequests = 0;
    this.totalLatency = 0;
    this.errorsByType = {};
    this.startTime = null;
    this.endTime = null;
  }

  recordSuccess(latency) {
    this.totalRequests++;
    this.successfulRequests++;
    this.totalLatency += latency;
  }

  recordFailure(errorType) {
    this.totalRequests++;
    this.failedRequests++;
    this.errorsByType[errorType] = (this.errorsByType[errorType] || 0) + 1;
  }

  getSuccessRate() {
    return this.totalRequests > 0 ? (this.successfulRequests / this.totalRequests) * 100 : 0;
  }

  getAverageLatency() {
    return this.successfulRequests > 0 ? this.totalLatency / this.successfulRequests : 0;
  }

  getErrorBreakdown() {
    return this.errorsByType;
  }
}

/**
 * Generate realistic test data
 */
function generateTestData() {
  const prompts = [
    "Create a modern SaaS website for a project management tool",
    "Design a landing page for an AI-powered analytics platform",
    "Build a responsive e-commerce site for organic products",
    "Develop a portfolio website for a digital agency",
    "Create a blog platform with dark mode support"
  ];

  const userPlans = ['free', 'pro', 'enterprise'];
  const userIds = Array.from({ length: 100 }, (_, i) => `user_${i + 1}`);

  return {
    prompt: prompts[Math.floor(Math.random() * prompts.length)],
    userId: userIds[Math.floor(Math.random() * userIds.length)],
    userPlan: userPlans[Math.floor(Math.random() * userPlans.length)],
    idempotencyKey: uuidv4()
  };
}

/**
 * Simulate a single user generation request
 */
async function simulateUserGeneration(userData, results) {
  const startTime = Date.now();

  try {
    const response = await axios.post(
      `${LOAD_TEST_CONFIG.BASE_URL}${LOAD_TEST_CONFIG.GENERATION_ENDPOINT}`,
      {
        prompt: userData.prompt
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userData.userId,
          'x-user-plan': userData.userPlan,
          'idempotency-key': userData.idempotencyKey
        },
        timeout: 30000 // 30 second timeout
      }
    );

    const latency = Date.now() - startTime;
    results.recordSuccess(latency);

    // Update Prometheus metrics
    httpRequestDuration.observe(latency / 1000, 'POST', LOAD_TEST_CONFIG.GENERATION_ENDPOINT, '200');
    aiGenerationRequests.inc({ user_plan: userData.userPlan });

    return {
      success: true,
      generationId: response.data.generationId,
      latency
    };

  } catch (error) {
    const latency = Date.now() - startTime;
    const errorType = error.response?.data?.error || error.code || 'unknown';

    results.recordFailure(errorType);

    // Update Prometheus metrics
    httpRequestDuration.observe(latency / 1000, 'POST', LOAD_TEST_CONFIG.GENERATION_ENDPOINT, '500');
    errorsTotal.inc({ type: errorType, source: 'load_test', severity: 'high' });

    return {
      success: false,
      error: error.message,
      errorType,
      latency
    };
  }
}

/**
 * Run parallel load test with concurrency control
 */
async function runParallelLoadTest() {
  const results = new LoadTestResults();
  results.startTime = new Date();

  console.log(`🚀 Starting load test with ${LOAD_TEST_CONFIG.NUM_USERS} users...`);
  console.log(`🔄 Concurrency level: ${LOAD_TEST_CONFIG.CONCURRENCY_LEVEL}`);
  console.log(`⏱ Test duration: ${LOAD_TEST_CONFIG.TEST_DURATION_MINUTES} minutes`);

  // Create an array of user test promises with concurrency control
  const users = Array.from({ length: LOAD_TEST_CONFIG.NUM_USERS }, () => generateTestData());

  // Process users in batches to control concurrency
  for (let i = 0; i < users.length; i += LOAD_TEST_CONFIG.CONCURRENCY_LEVEL) {
    const batch = users.slice(i, i + LOAD_TEST_CONFIG.CONCURRENCY_LEVEL);
    const batchPromises = batch.map(user => simulateUserGeneration(user, results));

    // Wait for current batch to complete before starting next
    await Promise.all(batchPromises);

    // Log progress
    const progress = Math.min(100, Math.round((i + batch.length) / users.length * 100));
    console.log(`📊 Progress: ${progress}% - Success: ${results.successfulRequests} - Failed: ${results.failedRequests}`);
  }

  results.endTime = new Date();
  return results;
}

/**
 * Fetch and log Prometheus metrics
 */
async function logPrometheusMetrics() {
  try {
    const response = await axios.get(LOAD_TEST_CONFIG.PROMETHEUS_ENDPOINT);
    const metrics = response.data;

    // Extract key metrics
    const httpRequestMatch = metrics.match(/http_requests_total\{.*?\}/g) || [];
    const aiGenerationMatch = metrics.match(/ai_generation_requests_total\{.*?\}/g) || [];
    const errorMatch = metrics.match(/errors_total\{.*?\}/g) || [];

    console.log('\n📈 Prometheus Metrics Summary:');
    console.log(`🔢 HTTP Requests: ${httpRequestMatch.length}`);
    console.log(`🤖 AI Generations: ${aiGenerationMatch.length}`);
    console.log(`❌ Errors: ${errorMatch.length}`);
  } catch (error) {
    console.error('⚠️ Failed to fetch Prometheus metrics:', error.message);
  }
}

/**
 * Generate load test report
 */
function generateReport(results) {
  const durationSeconds = Math.round((results.endTime - results.startTime) / 1000);
  const requestsPerSecond = results.totalRequests / durationSeconds;

  console.log('\n📋 Load Test Report');
  console.log('==================');
  console.log(`📅 Test Duration: ${durationSeconds} seconds`);
  console.log(`👥 Total Users: ${LOAD_TEST_CONFIG.NUM_USERS}`);
  console.log(`🔄 Concurrency: ${LOAD_TEST_CONFIG.CONCURRENCY_LEVEL}`);
  console.log(`📊 Total Requests: ${results.totalRequests}`);
  console.log(`✅ Successful: ${results.successfulRequests}`);
  console.log(`❌ Failed: ${results.failedRequests}`);
  console.log(`🎯 Success Rate: ${results.getSuccessRate().toFixed(2)}%`);
  console.log(`⏱ Avg Latency: ${results.getAverageLatency().toFixed(2)}ms`);
  console.log(`🚀 RPS: ${requestsPerSecond.toFixed(2)} requests/second`);

  console.log('\n🔴 Error Breakdown:');
  Object.entries(results.getErrorBreakdown()).forEach(([errorType, count]) => {
    const percentage = (count / results.failedRequests * 100).toFixed(2);
    console.log(`  - ${errorType}: ${count} (${percentage}%)`);
  });
}

/**
 * Main load test function
 */
async function runLoadTest() {
  try {
    logger.info('Starting comprehensive load test...');

    // Start the load test
    const results = await runParallelLoadTest();

    // Fetch Prometheus metrics
    await logPrometheusMetrics();

    // Generate final report
    generateReport(results);

    logger.info('Load test completed successfully');
    return results;

  } catch (error) {
    logger.error(`Load test failed: ${error.message}`);
    console.error('❌ Load test failed:', error.message);
    return null;
  }
}

// Run the load test if executed directly
if (require.main === module) {
  runLoadTest()
    .then(results => {
      process.exit(results ? 0 : 1);
    })
    .catch(error => {
      console.error('Load test execution failed:', error);
      process.exit(1);
    });
}

module.exports = {
  runLoadTest,
  generateTestData,
  simulateUserGeneration,
  LoadTestResults
};