import express from "express";
import fs from "fs";
import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const router = express.Router();

//
// CREATE POST
//
router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { caption, mention } = req.body;
    const image = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const post = await Post.create({
      user: req.user.id,
      caption,
      image,
      mention: mention || "",
    });

    const populatedPost = await Post.findById(post._id)
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar");

    // CREATE MENTION NOTIFICATION
    if (mention && mention.trim()) {
      const mentionedUser = await User.findOne({
        name: { $regex: `^${mention.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      });

      if (mentionedUser && mentionedUser._id.toString() !== req.user.id) {
        const notification = await Notification.create({
          sender: req.user.id,
          receiver: mentionedUser._id,
          type: "mention",
          post: post._id,
          message: `${populatedPost.user.name} mentioned you in a post`,
        });

        const io = req.app.get("io");
        if (io) {
          const populated = await Notification.findById(notification._id)
            .populate("sender", "name avatar")
            .populate("post", "caption image");
          io.to(mentionedUser._id.toString()).emit("newNotification", populated);
        }
      }
    }

    res.status(201).json(populatedPost);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//
// GET POSTS
//
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });

    res.json(posts);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//
// LIKE / UNLIKE POST
//
router.put("/like/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const alreadyLiked = post.likes.includes(req.user.id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.user.id
      );
    } else {
      post.likes.push(req.user.id);

      // CREATE LIKE NOTIFICATION (only if not liking own post)
      if (post.user.toString() !== req.user.id) {
        const liker = await User.findById(req.user.id).select("name avatar");
        const notification = await Notification.create({
          sender: req.user.id,
          receiver: post.user,
          type: "like",
          post: post._id,
          message: `${liker.name} liked your post`,
        });

        const io = req.app.get("io");
        if (io) {
          const populated = await Notification.findById(notification._id)
            .populate("sender", "name avatar")
            .populate("post", "caption image");
          io.to(post.user.toString()).emit("newNotification", populated);
        }
      }
    }

    await post.save();

    const updatedPost = await Post.findById(req.params.id)
      .populate("user", "name email avatar");

    res.json(updatedPost);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//
// EDIT POST
//
router.put("/:id", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { caption, mention } = req.body;
    if (caption !== undefined) post.caption = caption;
    if (mention !== undefined) post.mention = mention;

    if (req.file) {
      post.image = `/uploads/${req.file.filename}`;
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar");

    res.json(updatedPost);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//
// 💬 COMMENT POST
//
router.post("/comment/:id", authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({
      user: req.user.id,
      text,
    });

    await post.save();

    // CREATE COMMENT NOTIFICATION (only if not commenting on own post)
    if (post.user.toString() !== req.user.id) {
      const commenter = await User.findById(req.user.id).select("name avatar");
      const notification = await Notification.create({
        sender: req.user.id,
        receiver: post.user,
        type: "comment",
        post: post._id,
        message: `${commenter.name} commented on your post`,
      });

      const io = req.app.get("io");
      if (io) {
        const populated = await Notification.findById(notification._id)
          .populate("sender", "name avatar")
          .populate("post", "caption image");
        io.to(post.user.toString()).emit("newNotification", populated);
      }
    }

    const updatedPost = await Post.findById(req.params.id)
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar");

    res.json(updatedPost);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//
// DELETE POST
//
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (post.image && post.image.startsWith("/uploads/")) {
      const filePath = `.${post.image}`;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: "Post deleted" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;