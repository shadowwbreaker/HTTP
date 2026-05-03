const express = require("express")

const { validateEnv } = require("./config/env")
const { getHealth } = require("./system/health")
const { getDiagnostics } = require("./system/diagnostics")
const { isReady } = require("./system/readiness")
const { setupShutdown } = require("./system/shutdown")

const metricsMiddleware = require("./middleware/metricsMiddleware")
const errorMiddleware = require("./middleware/errorMiddleware")

validateEnv()

const app = express()

app.use(express.json())
app.use(metricsMiddleware)

// HEALTH
app.get("/health", async (req, res) => {
  const health = await getHealth()
  res.json(health)
})

// READINESS
app.get("/ready", async (req, res) => {
  const ready = await isReady()

  if (!ready) {
    return res.status(500).json({ status: "not ready" })
  }

  res.json({ status: "ready" })
})

// DIAGNOSTICS
app.get("/diagnostics", (req, res) => {
  res.json(getDiagnostics())
})

// routes...
// app.use("/api", routes)

app.use(errorMiddleware)

const server = app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`)
})

setupShutdown(server)