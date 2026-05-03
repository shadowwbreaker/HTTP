const schema = require("../../schemas/editorStateSchema")

const repo = require("../../repositories/editorRepository")
const versionRepo = require("../../repositories/versionRepository")

const undoService = require("./undoService")

async function updateState(projectId, newState) {

  const parsed = schema.safeParse({
    ...newState,
    projectId,
    updatedAt: Date.now()
  })

  if (!parsed.success) {
    throw new Error("INVALID_EDITOR_STATE")
  }

  const current = await repo.getState(projectId)

  if (current) {
    undoService.push(projectId, current)
  }

  await repo.saveState(projectId, parsed.data)

  return parsed.data

}

async function autosave(projectId, state) {

  return updateState(projectId, state)

}

async function undo(projectId) {

  const prev = undoService.undo(projectId)

  if (!prev) return null

  await repo.saveState(projectId, prev)

  return prev

}

async function createVersion(projectId) {

  const state = await repo.getState(projectId)

  if (!state) throw new Error("NO_STATE")

  await versionRepo.createVersion(projectId, state)

}

async function getVersions(projectId) {

  return versionRepo.getVersions(projectId)

}

module.exports = {
  updateState,
  autosave,
  undo,
  createVersion,
  getVersions
}