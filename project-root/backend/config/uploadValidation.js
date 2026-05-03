const securityConfig = require("../config/security");

function validateUpload(req, res, next) {

  const file = req.file;

  if (!file) {
    return next();
  }

  if (file.size > securityConfig.upload.maxFileSize) {
    return res.status(400).json({
      error: "File too large"
    });
  }

  if (!securityConfig.upload.allowedMimeTypes.includes(file.mimetype)) {
    return res.status(400).json({
      error: "Invalid file type"
    });
  }

  next();
}

module.exports = validateUpload;