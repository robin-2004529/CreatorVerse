import express from "express";
import { generateAI, generateImage } from "../controllers/aiController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protected AI routes
router.post("/generate", authMiddleware, generateAI);
router.post("/generate-image", authMiddleware, generateImage);

export default router;