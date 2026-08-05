import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    if (!name || !username || !email || !password)
      return res.status(400).json({ success: false, message: "All fields are required." });

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing)
      return res.status(409).json({ success: false, message: existing.email === email ? "Email already registered." : "Username already taken." });

    const user = await User.create({ name, username, email, password });
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, username: user.username, email: user.email, friendCount: 0, postsToday: 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password are required." });

    const user = await User.findOne({ email }).select("+password").populate("friends", "_id");
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid email or password." });

    const token = signToken(user._id);
    const postStatus = user.canPost();
    res.json({ success: true, token, user: { id: user._id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, friendCount: user.friends.length, postsToday: user.postsToday, postStatus } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Not authenticated." });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate("friends", "_id");
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    const postStatus = user.canPost();
    res.json({ success: true, user: { id: user._id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, friendCount: user.friends.length, postsToday: user.postsToday, postStatus } });
  } catch {
    res.status(401).json({ success: false, message: "Invalid token." });
  }
});

export default router;
