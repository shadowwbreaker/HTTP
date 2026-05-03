const express = require("express");
const router = express.Router();

const auth =
require("../middleware/authMiddleware");

const controller =
require("../controllers/projectController");

router.use(auth);

router.post(
"/",
controller.createProject
);

router.get(
"/",
controller.listProjects
);

router.get(
"/:id",
controller.getProject
);

router.delete(
"/:id",
controller.deleteProject
);

router.post(
"/:id/autosave",
controller.autosaveSite
);

router.get(
"/:id/history",
controller.projectHistory
);

router.get(
"/site/:siteId",
controller.getSiteVersion
);

module.exports = router;