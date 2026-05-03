// backend/routes/generations.js

const express = require('express');
const router = express.Router();

const { generateWebsite } = require('../controllers/generationController');

router.post('/generate', generateWebsite);

module.exports = router;