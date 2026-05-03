const crypto = require("crypto");

function jobId(data) {

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");

}

module.exports = jobId;