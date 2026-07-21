import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", authMiddleware, getNotifications);

router.get("/unread", authMiddleware, getUnreadCount);

router.put("/read/:id", authMiddleware, markAsRead);

router.put("/read-all", authMiddleware, markAllAsRead);

export default router;
