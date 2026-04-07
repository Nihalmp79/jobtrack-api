const express = require("express")
const cors = require("cors")
require("dotenv").config()

const authenticate = require("./middleware/auth")
const authRoutes = require("./routes/auth")
const applicationRoutes = require("./routes/applications")

const app = express()
const PORT = process.env.PORT || 5001

app.use(cors())
app.use(express.json())

// public routes
app.use("/auth", authRoutes)

// protected routes
app.use("/applications", authenticate, applicationRoutes)

app.get("/", (req, res) => {
  res.json({ message: "JobTrack API running!" })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})