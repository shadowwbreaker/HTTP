// backend/services/figmaService.js
const axios = require('axios');
const { FIGMA_TOKEN } = require('../../config/env');

const FIGMA_API_BASE = 'https://api.figma.com/v1';

async function getFile(fileKey) {
  const response = await axios.get(`${FIGMA_API_BASE}/files/${fileKey}`, {
    headers: { 'X-Figma-Token': FIGMA_TOKEN }
  });
  return response.data;
}

async function getFileNodes(fileKey, nodeIds = []) {
  const ids = nodeIds.join(',');
  const response = await axios.get(`${FIGMA_API_BASE}/files/${fileKey}/nodes?ids=${ids}`, {
    headers: { 'X-Figma-Token': FIGMA_TOKEN }
  });
  return response.data;
}

module.exports = {
  getFile,
  getFileNodes
};