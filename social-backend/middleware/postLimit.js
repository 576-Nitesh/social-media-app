export async function checkPostLimit(req, res, next) {
  try {
    const status = req.user.canPost();
    if (!status.allowed) {
      if (status.reason === "no_friends") {
        return res.status(403).json({ success: false, reason: "no_friends", message: "You need at least 1 friend to post." });
      }
      return res.status(403).json({ success: false, reason: "limit_reached", limit: status.limit, message: `Daily limit of ${status.limit} reached.` });
    }
    req.postStatus = status;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: "Error checking post limit." });
  }
}
