const express = require("express")
const { PrismaClient } = require("@prisma/client")

const router = express.Router()
const prisma = new PrismaClient()

// GET all applications for logged in user
router.get("/", async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: { userId: req.userId },
      orderBy: { appliedAt: "desc" }
    })
    res.json(applications)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch applications" })
  }
})

// GET one application
router.get("/:id", async (req, res) => {
  try {
    const application = await prisma.application.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: req.userId  // make sure user owns this application
      }
    })
    if (!application) {
      return res.status(404).json({ error: "Application not found" })
    }
    res.json(application)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch application" })
  }
})

// POST — create application
router.post("/", async (req, res) => {
  try {
    const { company, role, status, salary, location, jobUrl, notes } = req.body

    if (!company || !role) {
      return res.status(400).json({ error: "Company and role are required" })
    }

    const application = await prisma.application.create({
      data: {
        company,
        role,
        status: status || "Applied",
        salary,
        location,
        jobUrl,
        notes,
        userId: req.userId
      }
    })
    res.status(201).json(application)
  } catch (error) {
    res.status(500).json({ error: "Failed to create application" })
  }
})

// PUT — update application
router.put("/:id", async (req, res) => {
  try {
    const { company, role, status, salary, location, jobUrl, notes } = req.body

    // check user owns this application
    const existing = await prisma.application.findFirst({
      where: { id: parseInt(req.params.id), userId: req.userId }
    })
    if (!existing) {
      return res.status(404).json({ error: "Application not found" })
    }

    const application = await prisma.application.update({
      where: { id: parseInt(req.params.id) },
      data: { company, role, status, salary, location, jobUrl, notes }
    })
    res.json(application)
  } catch (error) {
    res.status(500).json({ error: "Failed to update application" })
  }
})

// DELETE — delete application
router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.application.findFirst({
      where: { id: parseInt(req.params.id), userId: req.userId }
    })
    if (!existing) {
      return res.status(404).json({ error: "Application not found" })
    }

    await prisma.application.delete({
      where: { id: parseInt(req.params.id) }
    })
    res.json({ message: "Application deleted" })
  } catch (error) {
    res.status(500).json({ error: "Failed to delete application" })
  }
})

module.exports = router