import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authenticated. Please log in." });
    }
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }
    const user = await User.findById(decoded.id).populate("friends", "_id name username avatar");
    if (!user) return res.status(401).json({ success: false, message: "User not found." });
    req.user = user;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: "Authentication error." });
  }
}
