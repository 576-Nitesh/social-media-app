import { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext(null);

const BASE = `${import.meta.env.VITE_API_URL}/api`;

function getToken() {
  return localStorage.getItem("token");
}

async function api(method, path, data = null, isForm = false) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (!isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: data ? (isForm ? data : JSON.stringify(data)) : undefined,
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (token) {
      api("GET", "/auth/me")
        .then((res) => setUser(res.user))
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadFeed();
  }, [user]);

  async function loadFeed() {
    try {
      const res = await api("GET", "/posts");
      setPosts(res.posts || []);
    } catch (err) {
      console.error("Failed to load feed:", err.message);
    }
  }

  async function register(name, username, email, password) {
    setAuthError("");
    try {
      const res = await api("POST", "/auth/register", { name, username, email, password });
      localStorage.setItem("token", res.token);
      setUser(res.user);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, message: err.message };
    }
  }

  async function login(email, password) {
    setAuthError("");
    try {
      const res = await api("POST", "/auth/login", { email, password });
      localStorage.setItem("token", res.token);
      setUser(res.user);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, message: err.message };
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setPosts([]);
  }

  function canPost() {
    if (!user) return { allowed: false, reason: "not_logged_in" };
    const fc = user.friendCount || 0;
    const postsToday = user.postsToday || 0;
    let limit;
    if (fc === 0) return { allowed: false, reason: "no_friends" };
    else if (fc === 1) limit = 1;
    else if (fc === 2) limit = 2;
    else if (fc > 10) limit = Infinity;
    else limit = fc;
    if (limit !== Infinity && postsToday >= limit)
      return { allowed: false, reason: "limit_reached", limit };
    return { allowed: true, remaining: limit === Infinity ? "∞" : limit - postsToday };
  }

  async function addPost({ content, media, mediaType }) {
    const check = canPost();
    if (!check.allowed) return check;
    try {
      let body;
      let isForm = false;
      if (media && media instanceof File) {
        body = new FormData();
        body.append("content", content || "");
        body.append("media", media);
        isForm = true;
      } else {
        body = { content };
      }
      const res = await api("POST", "/posts", body, isForm);
      setPosts((prev) => [res.post, ...prev]);
      setUser((u) => ({ ...u, postsToday: (u.postsToday || 0) + 1 }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  async function toggleLike(postId) {
    try {
      const res = await api("POST", `/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;
          return {
            ...p,
            likes: res.liked
              ? [...(p.likes || []), user.id]
              : (p.likes || []).filter((id) => id !== user.id),
          };
        })
      );
    } catch (err) {
      console.error("Like failed:", err.message);
    }
  }

  async function addComment(postId, text) {
    if (!text.trim()) return;
    try {
      const res = await api("POST", `/posts/${postId}/comment`, { text });
      setPosts((prev) =>
        prev.map((p) =>
          p._id !== postId ? p : { ...p, comments: [...(p.comments || []), res.comment] }
        )
      );
    } catch (err) {
      console.error("Comment failed:", err.message);
    }
  }

  async function sharePost(postId) {
    try {
      await api("POST", `/posts/${postId}/share`);
      setPosts((prev) =>
        prev.map((p) => p._id === postId ? { ...p, shares: (p.shares || 0) + 1 } : p)
      );
    } catch (err) {
      console.error("Share failed:", err.message);
    }
  }

  return (
    <UserContext.Provider value={{ user, posts, loading, authError, login, register, logout, canPost, addPost, toggleLike, addComment, sharePost, loadFeed }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
