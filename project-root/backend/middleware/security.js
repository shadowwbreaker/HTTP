const xss = require("xss-clean");
const mongoSanitize = require("express-mongo-sanitize");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const slowDown = require("express-slow-down");
const { body, validationResult } = require("express-validator");
const logger = require("../core/logger");
const AppError = require("../core/AppError");

const securityMiddleware = [];

// 1. Helmet for basic security headers
securityMiddleware.push(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
      fontSrc: ["'self'", "fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "cdn.jsdelivr.net"],
      connectSrc: ["'self'", "https://api.openai.com", "https://api.anthropic.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
}));

// 2. Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.ip + (req.user?.id || ''); // Rate limit by IP + user ID if authenticated
  },
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}, User: ${req.user?.id || 'anonymous'}`);
    res.status(429).json({
      error: 'Too many requests',
      message: 'You have exceeded the request limit. Please try again later.'
    });
  }
});

securityMiddleware.push((req, res, next) => {
  // Apply rate limiting only to specific routes
  if (req.path.startsWith('/api/') && !req.path.startsWith('/api/health')) {
    return limiter(req, res, next);
  }
  next();
});

// 3. Slow down aggressive clients
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 50, // allow 50 requests per 15 minutes, then...
  delayMs: 500, // begin adding 500ms of delay per request
  maxDelayMs: 10000, // max delay is 10 seconds
  keyGenerator: (req) => {
    return req.ip + (req.user?.id || ''); // Slow down by IP + user ID if authenticated
  },
  onLimitReached: (req, res, options) => {
    logger.warn(`Slow down limit reached for IP: ${req.ip}, User: ${req.user?.id || 'anonymous'}`);
  }
});

securityMiddleware.push((req, res, next) => {
  // Apply slow down only to specific routes
  if (req.path.startsWith('/api/') && !req.path.startsWith('/api/health')) {
    return speedLimiter(req, res, next);
  }
  next();
});

// 4. XSS protection
securityMiddleware.push(xss());

// 5. MongoDB query injection protection
securityMiddleware.push(mongoSanitize());

// 6. Request validation middleware
const validateRequest = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const errorDetails = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    logger.warn(`Validation failed for ${req.path}: ${JSON.stringify(errorDetails)}`);

    res.status(400).json({
      error: 'Validation failed',
      details: errorDetails
    });
  };
};

// 7. Abuse detection middleware
const abuseDetection = () => {
  return (req, res, next) => {
    // Check for suspicious patterns
    const suspiciousPatterns = [
      /<script\b[^>]*>(.*?)<\/script>/i,
      /eval\(/i,
      /document\.cookie/i,
      /window\.location/i,
      /onerror\s*=/i,
      /onload\s*=/i,
      /onmouseover\s*=/i,
      /javascript:/i,
      /vbscript:/i,
      /expression\(/i
    ];

    // Check body, query, and params
    const checkString = (str) => {
      if (!str || typeof str !== 'string') return false;
      return suspiciousPatterns.some(pattern => pattern.test(str));
    };

    const bodyValues = Object.values(req.body);
    const queryValues = Object.values(req.query);
    const paramsValues = Object.values(req.params);

    const allValues = [...bodyValues, ...queryValues, ...paramsValues];

    const suspiciousFound = allValues.some(value =>
      Array.isArray(value)
        ? value.some(checkString)
        : checkString(value)
    );

    if (suspiciousFound) {
      logger.warn(`Potential abuse detected from IP: ${req.ip}, User: ${req.user?.id || 'anonymous'}`);
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Request contains suspicious content'
      });
    }

    next();
  };
};

// 8. Content Security Policy reporting
securityMiddleware.push((req, res, next) => {
  res.setHeader('Content-Security-Policy-Report-Only',
    "default-src 'self'; script-src 'self' 'unsafe-inline' cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' fonts.googleapis.com; " +
    "font-src 'self' fonts.gstatic.com; img-src 'self' data: cdn.jsdelivr.net; " +
    "connect-src 'self' https://api.openai.com https://api.anthropic.com; " +
    "frame-src 'none'; object-src 'none'; report-uri /api/security/csp-report");
  next();
});

// 9. Security headers
securityMiddleware.push((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0'); // Disable XSS auditor
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

// 10. Request size limit
securityMiddleware.push((req, res, next) => {
  // This should be configured in the main app.js with body-parser
  next();
});

module.exports = {
  securityMiddleware,
  validateRequest,
  abuseDetection
};
