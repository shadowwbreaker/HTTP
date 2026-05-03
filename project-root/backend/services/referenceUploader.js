// backend/services/referenceUploader.js

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const STORAGE = path.join(__dirname, "../../storage/images");

function ensureStorage() {
  if (!fs.existsSync(STORAGE)) {
    fs.mkdirSync(STORAGE, { recursive: true });
  }
}

function saveReferenceImage(base64Data) {

  ensureStorage();

  const buffer = Buffer.from(base64Data, "base64");

  const hash = crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");

  const filePath = path.join(STORAGE, `${hash}.png`);

  fs.writeFileSync(filePath, buffer);

  return {
    hash,
    path: filePath
  };
}

module.exports = {
  saveReferenceImage
};