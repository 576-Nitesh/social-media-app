import { useState } from "react";
import { useUser } from "../context/UserContext";

function timeAgo(ts) {
  const s = (Date.now() - new Date(ts)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function SendIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  );
}

export default function PostCard({ post, onToast }) {
  const { user, toggleLike, addComment, sharePost } = useUser();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const userId = user?.id || user?._id;
  const liked = (post.likes || []).some(
    (l) => (l._id || l) === userId || (l._id || l)?.toString() === userId?.toString()
  );
  const likeCount = post.likes?.length || 0;
  const commentCount = post.comments?.length || 0;

  function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post._id, commentText);
    setCommentText("");
  }

  function handleShare() {
    sharePost(post._id);
    onToast("Post link copied to clipboard!", "success");
  }

  const authorName = post.author?.name || "Unknown";
  const authorUsername = post.author?.username || "";
  const authorInitials = authorName.slice(0, 2).toUpperCase();

  return (
    <article className={`post-card${post.isNew ? " post-new" : ""}`}>
      <div className="post-header">
        <div className="av av-md">{authorInitials}</div>
        <div className="post-author">
          <span className="post-name">{authorName}</span>
          <span className="post-handle">@{authorUsername}</span>
        </div>
        <span className="post-time">{timeAgo(post.createdAt)}</span>
      </div>

      {post.content && <div className="post-content">{post.content}</div>}

      {post.mediaUrl && (
        <div className="post-media">
          {post.mediaType === "image"
            ? <img src={`http://localhost:5000${post.mediaUrl}`} alt="post" />
            : <video src={`http://localhost:5000${post.mediaUrl}`} controls />}
        </div>
      )}

      <div className="post-stats">
        {likeCount > 0 && (
          <span className="stat-text"><span className="stat-heart">♥</span> {likeCount} {likeCount === 1 ? "like" : "likes"}</span>
        )}
        {commentCount > 0 && (
          <button className="stat-btn" onClick={() => setShowComments(!showComments)}>
            {commentCount} comment{commentCount !== 1 ? "s" : ""}
          </button>
        )}
        {post.shares > 0 && (
          <span className="stat-text">{post.shares} share{post.shares !== 1 ? "s" : ""}</span>
        )}
      </div>

      <div className="post-divider" />

      <div className="post-actions">
        <button className={`action-btn${liked ? " liked" : ""}`} onClick={() => toggleLike(post._id)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          {liked ? "Liked" : "Like"}
        </button>
        <button className="action-btn" onClick={() => setShowComments(!showComments)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Comment
        </button>
        <button className="action-btn" onClick={handleShare}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
          Share
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {(post.comments || []).map((c) => (
            <div key={c._id} className="comment-item">
              <div className="av av-xs">{(c.author?.name || "?").slice(0, 2).toUpperCase()}</div>
              <div className="comment-body">
                <span className="comment-author">{c.author?.name || "Unknown"}</span>
                <span className="comment-text">{c.text}</span>
              </div>
              <span className="comment-time">{timeAgo(c.createdAt)}</span>
            </div>
          ))}
          <form className="comment-form" onSubmit={handleComment}>
            <div className="av av-xs">{user?.name?.slice(0, 2).toUpperCase()}</div>
            <input
              className="comment-input"
              placeholder="Write a comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="comment-submit" disabled={!commentText.trim()}>
              <SendIcon />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
