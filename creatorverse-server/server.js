import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();


// HTTP SERVER FOR SOCKET.IO
const httpServer = createServer(app);


// SOCKET.IO SETUP
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});


// Middleware
app.use(cors());
app.use(express.json());


// Make io accessible in routes
app.set("io", io);


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/notifications", notificationRoutes);


app.use("/uploads", express.static("uploads"));


// TEST ROUTE
app.get("/", (req, res) => {
  res.send("CreatorVerse Backend Running 🚀");
});


// SOCKET CONNECTION
io.on("connection", (socket) => {

  console.log("Socket connected:", socket.id);


  // user joins personal room
  socket.on("joinRoom", (userId) => {

    socket.join(userId);

    console.log(
      "User joined room:",
      userId
    );

  });


  // send real time message
  socket.on("sendMessage", (data) => {

    io.to(data.receiver)
      .emit("receiveMessage", data);

  });


  socket.on("disconnect", () => {

    console.log(
      "Socket disconnected:",
      socket.id
    );

  });

});


// DATABASE CONNECTION
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {

    console.log("MongoDB Connected ✅");


    httpServer.listen(
      process.env.PORT || 5000,
      () => {

        console.log(
          `Server running on port ${process.env.PORT || 5000}`
        );

      }
    );

  })
  .catch((error) => {

    console.log(
      "MongoDB Error ❌",
      error
    );

  });
