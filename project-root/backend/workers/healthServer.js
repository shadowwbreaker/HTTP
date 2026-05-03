const express = require("express")

const app = express()

let isHealthy = true

app.get("/health", (req, res) => {

  if (!isHealthy) {
    return res.status(500).json({ status: "unhealthy" })
  }

  res.json({
    status: "ok",
    uptime: process.uptime()
  })

})

app.listen(4001, () => {
  console.log("Worker health server running on 4001")
})