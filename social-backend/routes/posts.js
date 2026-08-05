import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/protect.js";
import { checkPostLimit } from "../middleware/postLimit.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// GET /api/posts — public feed
router.get("/", protect, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name username avatar")
      .populate("comments.author", "name username avatar");
    const total = await Post.countDocuments();
    res.json({ success: true, posts, hasMore: page * limit < total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/posts — create post
router.post("/", protect, checkPostLimit, upload.single("media"), async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim() && !req.file)
      return res.status(400).json({ success: false, message: "Post must have text or media." });

    const post = await Post.create({
      author: req.user._id,
      content: content?.trim() || "",
      mediaUrl: req.file ? `/uploads/${req.file.filename}` : null,
      mediaType: req.file ? (req.file.mimetype.startsWith("video") ? "video" : "image") : null,
    });

    await req.user.incrementPostCount();
    await post.populate("author", "name username avatar");

    res.status(201).json({ success: true, post, postStatus: req.user.canPost() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/posts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "You can only delete your own posts." });
    await post.deleteOne();
    res.json({ success: true, message: "Post deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/posts/:id/like — toggle like
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    const liked = post.likes.includes(req.user._id);
    liked ? post.likes.pull(req.user._id) : post.likes.push(req.user._id);
    await post.save();
    res.json({ success: true, liked: !liked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/posts/:id/comment
router.post("/:id/comment", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ success: false, message: "Comment text required." });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    post.comments.push({ author: req.user._id, text: text.trim() });
    await post.save();
    await post.populate("comments.author", "name username avatar");
    res.status(201).json({ success: true, comment: post.comments[post.comments.length - 1] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/posts/:id/share
router.post("/:id/share", protect, async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { shares: 1 } }, { new: true });
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    res.json({ success: true, shares: post.shares });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
