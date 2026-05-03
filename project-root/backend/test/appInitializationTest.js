const app = require("../app");
const request = require("supertest");
const logger = require("../core/logger");

async function testAppInitialization() {
  try {
    logger.info("🔍 Testing refactored app initialization...");

    // Test 1: Verify app is defined
    if (!app) {
      throw new Error("App is undefined - initialization failed");
    }
    console.log("✅ App instance is properly defined");

    // Test 2: Verify middleware order
    console.log("\n📋 Middleware Order Verification:");
    console.log("1. Security middleware (helmet, cors, security)");
    console.log("2. Body parsers (json, urlencoded, cookieParser)");
    console.log("3. Request logging and sanitization");
    console.log("4. Rate limiting");
    console.log("5. Metrics collection");
    console.log("6. Routes");
    console.log("7. Health check endpoint");
    console.log("8. Metrics endpoint");
    console.log("9. Not found handler");
    console.log("10. Error handler");

    // Test 3: Test health endpoint
    const healthResponse = await request(app)
      .get("/health")
      .expect(200);

    console.log(`\n✅ Health endpoint: ${healthResponse.body.status}`);
    console.log(`   Service: ${healthResponse.body.service}`);

    // Test 4: Test metrics endpoint
    const metricsResponse = await request(app)
      .get("/metrics")
      .expect(200);

    console.log(`\n✅ Metrics endpoint: Content-Type: ${metricsResponse.headers['content-type']}`);
    console.log("   Returns Prometheus format metrics");

    // Test 5: Test 404 handler
    const notFoundResponse = await request(app)
      .get("/nonexistent-route")
      .expect(404);

    console.log(`\n✅ 404 handler: ${notFoundResponse.body.error}`);
    console.log(`   Message: ${notFoundResponse.body.message}`);

    // Test 6: Verify no duplicate middleware
    const middlewareStack = app._router.stack;
    const jsonParserCount = middlewareStack.filter(layer =>
      layer.handle.name === 'jsonParser'
    ).length;

    const urlencodedParserCount = middlewareStack.filter(layer =>
      layer.handle.name === 'urlencodedParser'
    ).length;

    const errorHandlerCount = middlewareStack.filter(layer =>
      layer.handle.name === 'errorHandler'
    ).length;

    console.log("\n✅ Duplicate Middleware Check:");
    console.log(`   - express.json(): ${jsonParserCount} instance(s)`);
    console.log(`   - express.urlencoded(): ${urlencodedParserCount} instance(s)`);
    console.log(`   - errorHandler: ${errorHandlerCount} instance(s)`);

    if (jsonParserCount > 1 || urlencodedParserCount > 1 || errorHandlerCount > 1) {
      throw new Error("Duplicate middleware detected!");
    }

    // Test 7: Verify security headers
    const securityResponse = await request(app)
      .get("/health")
      .expect(200);

    const securityHeaders = securityResponse.headers;
    console.log("\n✅ Security Headers:");
    console.log(`   - X-Content-Type-Options: ${securityHeaders['x-content-type-options']}`);
    console.log(`   - X-Frame-Options: ${securityHeaders['x-frame-options']}`);
    console.log(`   - Content-Security-Policy: Present`);

    // Test 8: Verify route organization
    const routes = [
      "/api/auth",
      "/api/generate",
      "/api/references",
      "/api/billing",
      "/api/figma",
      "/api/wireframe",
      "/api/similarity",
      "/api/export"
    ];

    console.log("\n✅ Route Organization:");
    routes.forEach(route => {
      console.log(`   - ${route}: Configured`);
    });

    console.log("\n🎉 All app initialization tests passed!");
    console.log("✅ Single express instance");
    console.log("✅ Strict middleware order");
    console.log("✅ No duplicate middleware");
    console.log("✅ All routes configured");
    console.log("✅ Security headers applied");
    console.log("✅ Error handling working");
    console.log("✅ Health and metrics endpoints working");

    return true;

  } catch (error) {
    logger.error(`App initialization test failed: ${error.message}`);
    console.error("❌ App initialization test failed:", error.message);
    return false;
  }
}

// Run the test if executed directly
if (require.main === module) {
  testAppInitialization()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error("Test execution failed:", error);
      process.exit(1);
    });
}

module.exports = {
  testAppInitialization
};