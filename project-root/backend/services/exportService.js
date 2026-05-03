// backend/services/exportService.js

const fs = require('fs');
const path = require('path');

function exportHTML(projectId) {

  const filePath = path.join(
    __dirname,
    "../../storage/generated_sites",
    `${projectId}.html`
  );

  if (!fs.existsSync(filePath)) {
    throw new Error("Site not found");
  }

  return filePath;
}

module.exports = {
  exportHTML
};