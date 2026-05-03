const crypto = require("crypto");
const { sanitizeHtml } = require("../../utils/htmlSanitizer");
const cacheService = require("../cache/aiCacheService");
const logger = require("../../core/logger");
const metrics = require("../../monitoring/metrics");

/**
 * Enhanced Reference Service with caching, hashing, sanitization, and deduplication
 */
class EnhancedReferenceService {
  constructor() {
    this.cache = cacheService;
    this.CACHE_TTL = 86400; // 24 hours
    this.MAX_SIZE = 20000; // 20KB limit
  }

  /**
   * Generate unique hash for reference content
   * @param {string} type - Reference type
   * @param {string} value - Reference value
   * @returns {string} - Unique hash
   */
  generateReferenceHash(type, value) {
    const normalizedValue = this._normalizeValue(value);
    const hashInput = `${type}:${normalizedValue}`;
    return crypto.createHash("sha256").update(hashInput).digest("hex");
  }

  /**
   * Normalize reference value for consistent hashing
   */
  _normalizeValue(value) {
    if (typeof value !== "string") {
      return String(value);
    }

    // Basic normalization
    return value
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  /**
   * Sanitize reference content
   * @param {string} content - Content to sanitize
   * @returns {string} - Sanitized content
   */
  sanitizeReferenceContent(content) {
    if (typeof content !== "string") {
      throw new Error("Content must be a string");
    }

    // Size limit check
    if (content.length > this.MAX_SIZE) {
      logger.warn(`Reference content exceeds size limit (${content.length} > ${this.MAX_SIZE})`);
      return content.substring(0, this.MAX_SIZE);
    }

    // HTML sanitization
    try {
      return sanitizeHtml(content);
    } catch (error) {
      logger.error(`HTML sanitization failed: ${error.message}`);
      // Fallback: basic sanitization
      return content.replace(/<[^>]*>/g, "");
    }
  }

  /**
   * Check cache for existing analysis
   * @param {string} referenceHash - Reference hash
   * @returns {Promise<Object|null>} - Cached analysis or null
   */
  async checkCache(referenceHash) {
    try {
      const cacheKey = this._getCacheKey(referenceHash);
      const cachedResult = await this.cache.get(cacheKey);

      if (cachedResult) {
        logger.info(`Cache hit for reference: ${referenceHash}`);
        metrics.cacheHits.inc({ type: "reference" });
        return JSON.parse(cachedResult);
      }

      return null;
    } catch (error) {
      logger.error(`Cache check failed: ${error.message}`);
      return null;
    }
  }

  /**
   * Store analysis result in cache
   * @param {string} referenceHash - Reference hash
   * @param {Object} result - Analysis result
   */
  async storeInCache(referenceHash, result) {
    try {
      const cacheKey = this._getCacheKey(referenceHash);
      await this.cache.set(cacheKey, JSON.stringify(result), this.CACHE_TTL);
      logger.info(`Cached reference analysis: ${referenceHash}`);
      metrics.cacheSets.inc({ type: "reference" });
    } catch (error) {
      logger.error(`Cache store failed: ${error.message}`);
    }
  }

  /**
   * Get cache key
   */
  _getCacheKey(referenceHash) {
    return `ref_analysis:${referenceHash}`;
  }

  /**
   * Enhanced reference analysis with caching and deduplication
   */
  async analyzeReference(input) {
    const { type, value } = input;

    // Generate unique hash for this reference
    const referenceHash = this.generateReferenceHash(type, value);
    logger.info(`Analyzing reference: ${type} (hash: ${referenceHash.substring(0, 8)}...)`);

    // Check cache first
    const cachedResult = await this.checkCache(referenceHash);
    if (cachedResult) {
      return cachedResult;
    }

    // Sanitize input
    let sanitizedValue;
    try {
      sanitizedValue = this.sanitizeReferenceContent(value);
    } catch (error) {
      logger.error(`Sanitization failed: ${error.message}`);
      throw new Error("Invalid reference content");
    }

    // Perform analysis based on type
    let result;
    try {
      result = await this._analyzeByType(type, sanitizedValue);
    } catch (error) {
      logger.error(`Reference analysis failed: ${error.message}`);
      throw new Error(`Failed to analyze ${type} reference`);
    }

    // Store in cache for future requests
    await this.storeInCache(referenceHash, result);

    return result;
  }

  /**
   * Type-specific analysis
   */
  async _analyzeByType(type, value) {
    switch (type) {
      case "image":
        return this._analyzeImage(value);
      case "url":
        return this._analyzeUrl(value);
      case "figma":
        return this._analyzeFigma(value);
      case "wireframe":
        return this._analyzeWireframe(value);
      default:
        throw new Error(`Unsupported reference type: ${type}`);
    }
  }

  /**
   * Analyze image reference
   */
  async _analyzeImage(imageData) {
    // Implementation would use AI vision analysis
    return {
      type: "image",
      sections: ["hero", "features", "cta", "footer"],
      colors: {
        primary: "#111827",
        secondary: "#3B82F6",
        background: "#FFFFFF"
      },
      metadata: {
        analysisType: "image",
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Analyze URL reference with sanitization
   */
  async _analyzeUrl(url) {
    // Sanitize URL
    const sanitizedUrl = this._sanitizeUrl(url);

    // Implementation would fetch and analyze URL content
    return {
      type: "url",
      sections: ["navbar", "hero", "features", "pricing", "footer"],
      colors: {
        primary: "#1F2937",
        secondary: "#6366F1",
        background: "#F9FAFB"
      },
      metadata: {
        analysisType: "url",
        url: sanitizedUrl,
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Sanitize URL
   */
  _sanitizeUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.href;
    } catch (error) {
      logger.error(`URL sanitization failed: ${error.message}`);
      throw new Error("Invalid URL");
    }
  }

  /**
   * Analyze Figma reference
   */
  async _analyzeFigma(figmaData) {
    return {
      type: "figma",
      sections: ["header", "hero", "features", "testimonials", "footer"],
      components: {
        buttons: 12,
        cards: 8,
        forms: 2
      },
      metadata: {
        analysisType: "figma",
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Analyze wireframe reference
   */
  async _analyzeWireframe(wireframeData) {
    return {
      type: "wireframe",
      sections: ["navigation", "hero", "content", "sidebar", "footer"],
      layout: "responsive",
      metadata: {
        analysisType: "wireframe",
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Get deduplication statistics
   */
  async getDeduplicationStats() {
    try {
      const stats = await this.cache.getStats();
      return {
        cacheHits: stats.cacheHits || 0,
        cacheMisses: stats.cacheMisses || 0,
        hitRate: stats.cacheHits ? (stats.cacheHits / (stats.cacheHits + stats.cacheMisses)) * 100 : 0
      };
    } catch (error) {
      logger.error(`Failed to get deduplication stats: ${error.message}`);
      return {
        cacheHits: 0,
        cacheMisses: 0,
        hitRate: 0
      };
    }
  }
}

// Singleton instance
const enhancedReferenceService = new EnhancedReferenceService();

module.exports = enhancedReferenceService;