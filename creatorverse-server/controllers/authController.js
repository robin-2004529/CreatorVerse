import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// =====================
// REGISTER USER
// =====================
export const register = async (req, res) => {
  try {
    const { name, email, password, bio = "", avatar = "" } = req.body;

    // 🔥 validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    // 🔥 check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // 🔥 hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔥 create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      bio,
      avatar,
    });

    // ❌ remove password before sending response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };

    return res.status(201).json({
      message: "User created successfully",
      user: userResponse,
    });

  } catch (err) {
    return res.status(500).json({
      message: "Server error",
    });
  }
};

// =====================
// LOGIN USER
// =====================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔥 validation
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 🔥 find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    // 🔥 check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // 🔥 create token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (err) {
    return res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};