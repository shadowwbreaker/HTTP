const stacks = new Map()

function push(projectId, state) {

  if (!stacks.has(projectId)) {
    stacks.set(projectId, [])
  }

  const stack = stacks.get(projectId)

  stack.push(JSON.stringify(state))

  if (stack.length > 50) {
    stack.shift()
  }

}

function undo(projectId) {

  const stack = stacks.get(projectId)

  if (!stack || stack.length < 2) return null

  stack.pop()

  return JSON.parse(stack[stack.length - 1])

}

module.exports = {
  push,
  undo
}