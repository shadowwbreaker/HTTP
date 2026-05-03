const express = require("express");
const controller = require("../controllers/exportController");

const router = express.Router();

router.post("/", controller.exportSite);

module.exports = router;