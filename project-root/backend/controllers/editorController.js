const service = require("../services/editor/editorService")

async function update(req, res, next) {

  try {

    const { projectId, state } = req.body

    const result = await service.updateState(projectId, state)

    res.json(result)

  } catch (err) {
    next(err)
  }

}

async function autosave(req, res, next) {

  try {

    const { projectId, state } = req.body

    const result = await service.autosave(projectId, state)

    res.json(result)

  } catch (err) {
    next(err)
  }

}

async function undo(req, res, next) {

  try {

    const { projectId } = req.body

    const result = await service.undo(projectId)

    res.json(result)

  } catch (err) {
    next(err)
  }

}

async function createVersion(req, res, next) {

  try {

    const { projectId } = req.body

    await service.createVersion(projectId)

    res.json({ success: true })

  } catch (err) {
    next(err)
  }

}

async function getVersions(req, res, next) {

  try {

    const { projectId } = req.params

    const versions = await service.getVersions(projectId)

    res.json(versions)

  } catch (err) {
    next(err)
  }

}

module.exports = {
  update,
  autosave,
  undo,
  createVersion,
  getVersions
}