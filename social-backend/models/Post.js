import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, trim: true, maxlength: 500 },
  mediaUrl: { type: String, default: null },
  mediaType: { type: String, enum: ["image", "video", null], default: null },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [commentSchema],
  shares: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("Post", postSchema);
