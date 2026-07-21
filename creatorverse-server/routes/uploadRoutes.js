import express from "express";
import upload from "../middleware/upload.js";
import Project from "../models/Project.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// EXISTING: create a project (title required, saves a Project doc)
router.post("/", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    const { title, description, category, links } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    let parsedLinks = [];
    if (links) {
      try {
        parsedLinks = JSON.parse(links);
      } catch {
        parsedLinks = [];
      }
    }

    const project = await Project.create({
      title,
      description,
      category,
      links: parsedLinks,
      filePath: req.file.path,
      fileName: req.file.filename,
      user: req.user.id,
    });

    res.status(201).json(project);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Upload failed" });
  }
});

// NEW: just store an image file (profile photo etc), no Project created
router.post("/avatar", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    res.status(201).json({ url });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Upload failed" });
  }
});

export default router;