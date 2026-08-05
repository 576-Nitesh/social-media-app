import { useState, useRef } from "react";
import { useUser } from "../context/UserContext";

export default function PostComposer({ onToast }) {
  const { user, addPost, canPost } = useUser();
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [focused, setFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef();

  const status = canPost();
  const LIMIT = 500;
  const remaining = LIMIT - content.length;

  function handleMedia(e) {
    const file = e.target.files[0];
    if (!file) return;
    const type = file.type.startsWith("video") ? "video" : "image";
    setMediaFile(file);
    setMediaType(type);
    setMediaPreview(URL.createObjectURL(file));
  }

  function removeMedia() {
    setMediaFile(null);
    setMediaType(null);
    setMediaPreview(null);
    fileRef.current.value = "";
  }

  async function handleSubmit() {
    if (!content.trim() && !mediaFile) return;
    setSubmitting(true);
    const result = await addPost({ content: content.trim(), media: mediaFile, mediaType });
    if (result?.success) {
      setContent("");
      removeMedia();
      setFocused(false);
      onToast("Post shared!", "success");
    } else {
      onToast(result?.message || "Could not post.", "error");
    }
    setSubmitting(false);
  }

  const showActions = focused || content || mediaPreview;

  return (
    <div className={`composer${focused ? " focused" : ""}`}>
      <div className="composer-top">
        <div className="av av-md">{user?.name?.slice(0, 2).toUpperCase()}</div>
        <div className="composer-field">
          <textarea
            className="ctextarea"
            placeholder={
              !status.allowed
                ? status.reason === "no_friends"
                  ? "Add friends to start posting publicly…"
                  : `Daily limit reached`
                : "What's on your mind?"
            }
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, LIMIT))}
            onFocus={() => setFocused(true)}
            disabled={!status.allowed}
            rows={focused ? 4 : 2}
          />
        </div>
      </div>

      {mediaPreview && (
        <div className="media-preview">
          {mediaType === "image"
            ? <img src={mediaPreview} alt="preview" />
            : <video src={mediaPreview} controls />}
          <button className="media-rm" onClick={removeMedia}>✕</button>
        </div>
      )}

      {!status.allowed && (
        <div className={`limit-banner ${status.reason === "no_friends" ? "lb-friends" : "lb-reached"}`}>
          <span className="li">{status.reason === "no_friends" ? "👥" : "⏰"}</span>
          <span>
            {status.reason === "no_friends"
              ? <span>You need at least <strong>1 friend</strong> to post publicly.</span>
              : <span>Daily limit of <strong>{status.limit} post{status.limit > 1 ? "s" : ""}</strong> reached.</span>}
          </span>
        </div>
      )}

      {showActions && (
        <div className="cactions">
          <div className="ctools">
            <input ref={fileRef} type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={handleMedia} />
            <button className="tool-btn" onClick={() => fileRef.current.click()} disabled={!status.allowed}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              Photo / Video
            </button>
            <span className={`char-count${remaining < 50 ? " char-warn" : ""}${remaining < 10 ? " char-danger" : ""}`}>
              {remaining}
            </span>
          </div>
          <div className="cright">
            {status.allowed && (
              <span className="remaining-pill">{status.remaining} left today</span>
            )}
            <button
              className="post-btn"
              onClick={handleSubmit}
              disabled={(!content.trim() && !mediaFile) || !status.allowed || submitting}
            >
              {submitting ? <><span className="spinner" /> Posting…</> : "Post"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
