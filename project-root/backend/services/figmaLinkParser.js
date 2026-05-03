// backend/services/figmaLinkParser.js

function parseFigmaLink(link) {

  const regex = /figma\.com\/file\/([a-zA-Z0-9]+)/;

  const match = link.match(regex);

  if (!match) {
    throw new Error("Invalid Figma link");
  }

  return {
    fileKey: match[1]
  };
}

module.exports = {
  parseFigmaLink
};