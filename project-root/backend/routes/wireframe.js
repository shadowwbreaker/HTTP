// backend/routes/wireframe.js

const express = require("express");

const router = express.Router();

const {
  uploadWireframe
} = require("../controllers/wireframeController");

router.post("/import", uploadWireframe);

module.exports = router;