import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  avatar: { type: String, default: null },
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  postsToday: { type: Number, default: 0 },
  postCountDate: { type: String, default: null },
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.getPostLimit = function () {
  const fc = this.friends.length;
  if (fc === 0) return 0;
  if (fc === 1) return 1;
  if (fc === 2) return 2;
  if (fc > 10) return Infinity;
  return fc;
};

userSchema.methods.canPost = function () {
  const today = new Date().toISOString().slice(0, 10);
  if (this.postCountDate !== today) {
    this.postsToday = 0;
    this.postCountDate = today;
  }
  const limit = this.getPostLimit();
  if (limit === 0) return { allowed: false, reason: "no_friends" };
  if (this.postsToday >= limit && limit !== Infinity)
    return { allowed: false, reason: "limit_reached", limit };
  return { allowed: true, remaining: limit === Infinity ? null : limit - this.postsToday, unlimited: limit === Infinity };
};

userSchema.methods.incrementPostCount = async function () {
  const today = new Date().toISOString().slice(0, 10);
  if (this.postCountDate !== today) {
    this.postsToday = 1;
    this.postCountDate = today;
  } else {
    this.postsToday += 1;
  }
  await this.save();
};

export default mongoose.model("User", userSchema);
