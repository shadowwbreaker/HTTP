const express = require("express")
const { register } = require("./metrics")

const app = express()

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType)
  res.end(await register.metrics())
})

app.listen(9090, () => {
  console.log("Prometheus metrics on 9090")
})