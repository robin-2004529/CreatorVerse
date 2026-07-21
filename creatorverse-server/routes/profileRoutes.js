import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

// GET ALL CREATORS (public, for Explore page)
router.get("/creators", async (req, res) => {
  try {
    const creators = await User.find({}).select("-password -email");
    res.json(creators);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL USERS (for messaging list)
router.get("/users", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select(
      "-password"
    );

    res.json(users);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// SEARCH USERS BY NAME
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) {
      return res.json([]);
    }

    const users = await User.find({
      _id: { $ne: req.user.id },
      name: { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
    })
      .limit(10)
      .select("-password");

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET PROFILE
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    res.json({
      message: "Profile fetched successfully ✅",
      user,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// UPDATE PROFILE
router.put("/update", authMiddleware, async (req, res) => {
  try {
    const { name, bio, role, avatar, skills, stats } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const updateData = { name, bio, role, avatar, skills };
    if (stats) updateData.stats = stats;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    ).select("-password");

    res.json({
      message: "Profile updated successfully ✅",
      user: updatedUser,
    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// GET SINGLE USER BY ID (for viewing another creator's portfolio)
// Must stay below /users and / — Express matches routes top-to-bottom,
// and this would otherwise swallow those as if "users" were an :id.
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "Profile fetched successfully ✅", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;