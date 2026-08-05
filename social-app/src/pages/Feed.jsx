import { useState, useEffect } from "react";
import PostComposer from "../components/PostComposer";
import PostCard from "../components/PostCard";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Friends from "./Friends";
import { useUser } from "../context/UserContext";

export default function Feed() {
  const { posts, user } = useUser();
  const [page, setPage] = useState("feed");
  const [toast, setToast] = useState(null);

  // Listen for friend count changes and refresh user
  useEffect(() => {
    function handleFriendChange(e) {
      // force re-read from backend on next render
      window.location.reload();
    }
    window.addEventListener("friendCountChanged", handleFriendChange);
    return () => window.removeEventListener("friendCountChanged", handleFriendChange);
  }, []);

  function showToast(msg, type = "info") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="feed-layout">
      <Navbar page={page} setPage={setPage} />

      {page === "friends" ? (
        <div className="friends-layout">
          <Friends />
        </div>
      ) : (
        <div className="feed-body">
          <aside className="feed-sidebar">
            <Sidebar />
          </aside>
          <main className="feed-main">
            <PostComposer onToast={showToast} />
            {posts.length === 0 ? (
              <div className="empty-feed">
                No posts yet — be the first to post!
              </div>
            ) : (
              <div className="posts-list">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} onToast={showToast} />
                ))}
              </div>
            )}
          </main>
        </div>
      )}

      {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}