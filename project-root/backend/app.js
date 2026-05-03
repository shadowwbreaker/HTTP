// Refactored backend/app.js - Single express instance with organized middleware
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { getMetrics } = require("./core/metrics");

const logger = require("./core/logger");
const securityConfig = require("./config/security");

// Middleware imports
const securityMiddleware = require("./middleware/security");
const rateLimiter = require("./middleware/rateLimit");
const errorHandler = require("./middleware/errorHandler");
const requestLogger = require("./middleware/requestLogger");
const securityHeaders = require("./middleware/securityHeaders");
const sanitizeInput = require("./middleware/sanitizeInput");
const metricsMiddleware = require("./middleware/metricsMiddleware");

// Routes imports
const authRoutes = require("./routes/auth");
const generationRoutes = require("./routes/generationRoutes");
const referenceRoutes = require("./routes/references");
const billingRoutes = require("./routes/billingRoutes");
const figmaRoutes = require("./routes/figma");
const wireframeRoutes = require("./routes/wireframe");
const similarityRoutes = require("./routes/similarity");
const exportRoutes = require("./routes/exportRoutes");
const previewRoutes = require("./routes/previewRoutes");

// Create single express instance
const app = express();

// 1. Security middleware (first line of defense)
app.use(helmet());
app.use(cors());
app.use(securityMiddleware);
app.use(securityHeaders());

// 2. Body parsers (must come before routes)
app.use(express.json({ limit: securityConfig.bodyLimit }));
app.use(express.urlencoded({ extended: true, limit: securityConfig.bodyLimit }));
app.use(cookieParser());

// 3. Request logging and sanitization
app.use(requestLogger);
app.use(sanitizeInput);

// 4. Rate limiting (after body parsing, before routes)
app.use(rateLimiter);

// 5. Metrics collection
app.use(metricsMiddleware);

// 6. Routes
app.use("/", previewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/generate", generationRoutes);
app.use("/api/references", referenceRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/figma", figmaRoutes);
app.use("/api/wireframe", wireframeRoutes);
app.use("/api/similarity", similarityRoutes);
app.use("/api/export", exportRoutes);

// 7. Health check endpoint
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        service: "ai-website-builder"
    });
});

// 8. Metrics endpoint
app.get("/metrics", async (req, res) => {
    const metrics = await getMetrics();
    res.set("Content-Type", "text/plain");
    res.send(metrics);
});

// 9. Not found handler (must come before error handler)
app.use((req, res, next) => {
    res.status(404).json({
        error: "Not Found",
        message: `The requested resource ${req.path} was not found`
    });
});

// 10. Error handler (must be last)
app.use(errorHandler);

module.exports = app;
