import express from "express";
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
import { protect } from "../middleware/protect.js";

const router = express.Router();

// GET /api/friends
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("friends", "name username avatar");
    res.json({ success: true, friends: user.friends });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/friends/requests — pending requests to me
router.get("/requests", protect, async (req, res) => {
  try {
    const requests = await FriendRequest.find({ to: req.user._id, status: "pending" }).populate("from", "name username avatar");
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/friends/search?q=
router.get("/search", protect, async (req, res) => {
  try {
    const q = req.query.q?.trim();
    if (!q || q.length < 2) return res.status(400).json({ success: false, message: "Query too short." });
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [{ name: { $regex: q, $options: "i" } }, { username: { $regex: q, $options: "i" } }],
    }).select("name username avatar").limit(10);
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/friends/request/:userId
router.post("/request/:userId", protect, async (req, res) => {
  try {
    const toId = req.params.userId;
    if (toId === req.user._id.toString())
      return res.status(400).json({ success: false, message: "Cannot add yourself." });
    const toUser = await User.findById(toId);
    if (!toUser) return res.status(404).json({ success: false, message: "User not found." });
    if (req.user.friends.map(f => f._id.toString()).includes(toId))
      return res.status(409).json({ success: false, message: "Already friends." });
    const existing = await FriendRequest.findOne({ $or: [{ from: req.user._id, to: toId }, { from: toId, to: req.user._id }], status: "pending" });
    if (existing) return res.status(409).json({ success: false, message: "Request already pending." });
    const request = await FriendRequest.create({ from: req.user._id, to: toId });
    await request.populate("to", "name username avatar");
    res.status(201).json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/friends/accept/:requestId
router.post("/accept/:requestId", protect, async (req, res) => {
  try {
    const request = await FriendRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });
    if (request.to.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not your request." });
    request.status = "accepted";
    await request.save();
    await User.findByIdAndUpdate(request.from, { $addToSet: { friends: request.to } });
    await User.findByIdAndUpdate(request.to, { $addToSet: { friends: request.from } });
    const updatedUser = await User.findById(req.user._id).populate("friends", "name username avatar");
    res.json({ success: true, friends: updatedUser.friends, friendCount: updatedUser.friends.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/friends/reject/:requestId
router.post("/reject/:requestId", protect, async (req, res) => {
  try {
    const request = await FriendRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });
    request.status = "rejected";
    await request.save();
    res.json({ success: true, message: "Request rejected." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/friends/:userId
router.delete("/:userId", protect, async (req, res) => {
  try {
    const otherId = req.params.userId;
    await User.findByIdAndUpdate(req.user._id, { $pull: { friends: otherId } });
    await User.findByIdAndUpdate(otherId, { $pull: { friends: req.user._id } });
    await FriendRequest.deleteMany({ $or: [{ from: req.user._id, to: otherId }, { from: otherId, to: req.user._id }] });
    res.json({ success: true, message: "Friend removed." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
