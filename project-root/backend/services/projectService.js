const { v4: uuidv4 } = require("uuid");
const Project = require("../models/Project");
const Site = require("../models/Site");
const Generation = require("../models/Generation");

async function createProject({ userId, name, description }) {

    const project = await Project.create({
        id: uuidv4(),
        user_id: userId,
        name,
        description
    });

    return project;

}

async function getProject(projectId, userId) {

    const project = await Project.findOne({
        where: {
            id: projectId,
            user_id: userId
        }
    });

    if (!project) {
        throw new Error("Project not found");
    }

    return project;

}

async function listProjects(userId) {

    const projects = await Project.findAll({
        where: {
            user_id: userId
        },
        order: [["created_at", "DESC"]]
    });

    return projects;

}

async function deleteProject(projectId, userId) {

    const project = await getProject(projectId, userId);

    await Site.destroy({
        where: { project_id: project.id }
    });

    await Generation.destroy({
        where: { project_id: project.id }
    });

    await project.destroy();

    return true;

}

async function autosaveSite({
    projectId,
    layout,
    content,
    tokens
}) {

    const site = await Site.create({
        id: uuidv4(),
        project_id: projectId,
        layout,
        content,
        design_tokens: tokens,
        version: Date.now()
    });

    return site;

}

async function getProjectHistory(projectId) {

    const history = await Site.findAll({
        where: { project_id: projectId },
        order: [["created_at", "DESC"]]
    });

    return history;

}

async function getSiteVersion(siteId) {

    const site = await Site.findOne({
        where: { id: siteId }
    });

    if (!site) {
        throw new Error("Site version not found");
    }

    return site;

}

module.exports = {

    createProject,
    getProject,
    listProjects,
    deleteProject,
    autosaveSite,
    getProjectHistory,
    getSiteVersion

};