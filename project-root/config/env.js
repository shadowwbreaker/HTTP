// config/env.js
require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret',
  FIGMA_TOKEN: process.env.FIGMA_TOKEN || '',
  AI_API_KEY: process.env.AI_API_KEY || '',
  STORAGE_PATH: process.env.STORAGE_PATH || './storage'
};