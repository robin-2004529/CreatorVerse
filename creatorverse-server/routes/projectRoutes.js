import express from "express";
import fs from "fs";
import upload from "../middleware/upload.js";
import Project from "../models/Project.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL PROJECTS (public)
router.get("/all", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
});

// GET PROJECTS BY USER ID (public)
router.get("/user/:userId", async (req, res) => {
  try {
    const projects = await Project.find({ user: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(projects);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
});

// GET MY PROJECTS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.json(projects);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
});

// UPDATE PROJECT
router.put("/:id", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { title, description, category, links } = req.body;

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (category !== undefined) project.category = category;

    if (links) {
      try {
        project.links = JSON.parse(links);
      } catch {
        // keep existing links if parse fails
      }
    }

    if (req.file) {
      if (project.filePath) {
        fs.unlink(project.filePath, () => {});
      }
      project.filePath = req.file.path;
      project.fileName = req.file.filename;
    }

    await project.save();

    res.json(project);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to update project" });
  }
});

// DELETE PROJECT
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this project" });
    }

    if (project.filePath) {
      fs.unlink(project.filePath, () => {});
    }

    await project.deleteOne();

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to delete project" });
  }
});

export default router;
