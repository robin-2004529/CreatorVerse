import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  sendMessage,
  getMessages,
  getConversations
} from "../controllers/messageController.js";


const router = express.Router();


router.post(
  "/",
  authMiddleware,
  sendMessage
);


router.get(
  "/conversations",
  authMiddleware,
  getConversations
);


router.get(
  "/:userId",
  authMiddleware,
  getMessages
);


export default router;