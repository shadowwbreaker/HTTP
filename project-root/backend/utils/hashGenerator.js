const crypto = require("crypto");

function hash(data) {

  const string = typeof data === "string"
    ? data
    : JSON.stringify(data);

  return crypto
    .createHash("sha256")
    .update(string)
    .digest("hex");

}

module.exports = hash;