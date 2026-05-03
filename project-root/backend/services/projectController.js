const projectService =
require("../services/projectService");

async function createProject(req, res, next) {

    try {

        const project =
        await projectService.createProject({

            userId: req.user.id,
            name: req.body.name,
            description: req.body.description

        });

        res.json(project);

    } catch (err) {
        next(err);
    }

}

async function listProjects(req, res, next) {

    try {

        const projects =
        await projectService.listProjects(
            req.user.id
        );

        res.json(projects);

    } catch (err) {
        next(err);
    }

}

async function getProject(req, res, next) {

    try {

        const project =
        await projectService.getProject(
            req.params.id,
            req.user.id
        );

        res.json(project);

    } catch (err) {
        next(err);
    }

}

async function deleteProject(req, res, next) {

    try {

        await projectService.deleteProject(
            req.params.id,
            req.user.id
        );

        res.json({
            success: true
        });

    } catch (err) {
        next(err);
    }

}

async function autosaveSite(req, res, next) {

    try {

        const site =
        await projectService.autosaveSite({

            projectId: req.params.id,
            layout: req.body.layout,
            content: req.body.content,
            tokens: req.body.tokens

        });

        res.json(site);

    } catch (err) {
        next(err);
    }

}

async function projectHistory(req, res, next) {

    try {

        const history =
        await projectService.getProjectHistory(
            req.params.id
        );

        res.json(history);

    } catch (err) {
        next(err);
    }

}

async function getSiteVersion(req, res, next) {

    try {

        const site =
        await projectService.getSiteVersion(
            req.params.siteId
        );

        res.json(site);

    } catch (err) {
        next(err);
    }

}

module.exports = {

    createProject,
    listProjects,
    getProject,
    deleteProject,
    autosaveSite,
    projectHistory,
    getSiteVersion

};