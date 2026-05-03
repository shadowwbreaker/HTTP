const sanitizeHtml = require("sanitize-html");
const securityConfig = require("../config/security");

function sanitize(input) {
  if (!input) return "";

  return sanitizeHtml(input, {
    allowedTags: securityConfig.htmlSanitizer.allowedTags,
    allowedAttributes: securityConfig.htmlSanitizer.allowedAttributes
  });
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== "object") return obj;

  const result = {};

  for (const key of Object.keys(obj)) {
    const value = obj[key];

    if (typeof value === "string") {
      result[key] = sanitize(value);
    } else if (typeof value === "object") {
      result[key] = sanitizeObject(value);
    } else {
      result[key] = value;
    }
  }

  return result;
}

module.exports = {
  sanitize,
  sanitizeObject
};