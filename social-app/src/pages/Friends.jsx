import { useState, useEffect } from "react";
import { useUser } from "../context/UserContext";

const BASE = "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("token");
}

async function api(method, path, data = null) {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  };
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}

export default function Friends() {
  const { user, setUser } = useUser();
  const [tab, setTab] = useState("discover");
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sentIds, setSentIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadFriends();
    loadRequests();
  }, []);

  async function loadFriends() {
    try {
      const res = await api("GET", "/friends");
      setFriends(res.friends || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadRequests() {
    try {
      const res = await api("GET", "/friends/requests");
      setRequests(res.requests || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!searchQ.trim() || searchQ.length < 2) return;
    setLoading(true);
    try {
      const res = await api("GET", `/friends/search?q=${encodeURIComponent(searchQ)}`);
      setSearchResults(res.users || []);
    } catch (err) {
      setMsg(err.message);
    }
    setLoading(false);
  }

  async function sendRequest(userId) {
    try {
      await api("POST", `/friends/request/${userId}`);
      setSentIds((prev) => [...prev, userId]);
      setMsg("Friend request sent!");
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      setMsg(err.message);
      setTimeout(() => setMsg(""), 2500);
    }
  }

  async function acceptRequest(requestId, fromUserId) {
    try {
      const res = await api("POST", `/friends/accept/${requestId}`);
      setRequests((prev) => prev.filter((r) => r._id !== requestId));
      setFriends(res.friends || []);
      // Update friend count in user context
      window.dispatchEvent(new CustomEvent("friendCountChanged", { detail: res.friendCount }));
      setMsg("Friend added!");
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function rejectRequest(requestId) {
    try {
      await api("POST", `/friends/reject/${requestId}`);
      setRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function removeFriend(userId) {
    try {
      await api("DELETE", `/friends/${userId}`);
      setFriends((prev) => prev.filter((f) => f._id !== userId));
      setMsg("Friend removed.");
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      setMsg(err.message);
    }
  }

  const myFriendIds = friends.map((f) => f._id);

  return (
    <div className="friends-page">
      {/* Tabs */}
      <div className="friends-tabs">
        <button className={`ftab${tab === "discover" ? " active" : ""}`} onClick={() => setTab("discover")}>
          Discover
        </button>
        <button className={`ftab${tab === "requests" ? " active" : ""}`} onClick={() => setTab("requests")}>
          Requests {requests.length > 0 && <span className="req-badge">{requests.length}</span>}
        </button>
        <button className={`ftab${tab === "friends" ? " active" : ""}`} onClick={() => setTab("friends")}>
          My Friends {friends.length > 0 && <span className="req-badge">{friends.length}</span>}
        </button>
      </div>

      {msg && <div className="friends-msg">{msg}</div>}

      {/* Discover */}
      {tab === "discover" && (
        <div className="friends-section">
          <form className="search-form" onSubmit={handleSearch}>
            <input
              className="search-input"
              placeholder="Search by name or username…"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
            />
            <button className="search-btn" type="submit" disabled={loading}>
              {loading ? "…" : "Search"}
            </button>
          </form>

          {searchResults.length === 0 && (
            <div className="empty-state">Search for people to connect with</div>
          )}

          <div className="user-list">
            {searchResults.map((u) => {
              const isFriend = myFriendIds.includes(u._id);
              const isSent = sentIds.includes(u._id);
              return (
                <div key={u._id} className="user-card">
                  <div className="av av-md">{u.name.slice(0, 2).toUpperCase()}</div>
                  <div className="user-info">
                    <div className="user-name">{u.name}</div>
                    <div className="user-handle">@{u.username}</div>
                  </div>
                  {isFriend ? (
                    <span className="friend-tag">Friends</span>
                  ) : isSent ? (
                    <span className="sent-tag">Sent</span>
                  ) : (
                    <button className="add-btn" onClick={() => sendRequest(u._id)}>
                      + Add
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Requests */}
      {tab === "requests" && (
        <div className="friends-section">
          {requests.length === 0 ? (
            <div className="empty-state">No pending friend requests</div>
          ) : (
            <div className="user-list">
              {requests.map((r) => (
                <div key={r._id} className="user-card">
                  <div className="av av-md">{r.from.name.slice(0, 2).toUpperCase()}</div>
                  <div className="user-info">
                    <div className="user-name">{r.from.name}</div>
                    <div className="user-handle">@{r.from.username}</div>
                  </div>
                  <div className="req-actions">
                    <button className="accept-btn" onClick={() => acceptRequest(r._id, r.from._id)}>Accept</button>
                    <button className="reject-btn" onClick={() => rejectRequest(r._id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Friends */}
      {tab === "friends" && (
        <div className="friends-section">
          {friends.length === 0 ? (
            <div className="empty-state">You have no friends yet. Go discover people!</div>
          ) : (
            <div className="user-list">
              {friends.map((f) => (
                <div key={f._id} className="user-card">
                  <div className="av av-md">{f.name.slice(0, 2).toUpperCase()}</div>
                  <div className="user-info">
                    <div className="user-name">{f.name}</div>
                    <div className="user-handle">@{f.username}</div>
                  </div>
                  <button className="remove-btn" onClick={() => removeFriend(f._id)}>Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
