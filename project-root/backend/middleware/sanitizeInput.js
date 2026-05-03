const { sanitizeObject } = require("../utils/htmlSanitizer");

function sanitizeInput(req, res, next) {

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
}

module.exports = sanitizeInput;