import { useUser } from "../context/UserContext";

const RULES = [
  { dot: "rdot-red",   text: "0 friends → Cannot post" },
  { dot: "rdot-amber", text: "1 friend → 1 post / day" },
  { dot: "rdot-amber", text: "2 friends → 2 posts / day" },
  { dot: "rdot-green", text: "10+ friends → Unlimited" },
];

export default function Sidebar() {
  const { user, canPost } = useUser();
  const status = canPost();
  const fc = user?.friendCount || 0;
  let limit;
  if (fc === 0) limit = 0;
  else if (fc === 1) limit = 1;
  else if (fc === 2) limit = 2;
  else if (fc > 10) limit = "∞";
  else limit = fc;

  return (
    <div className="sidebar">
      {/* Profile card */}
      <div className="scard profile-card">
        <div className="profile-banner" />
        <div className="profile-body">
          <div className="av av-lg">{user?.name?.slice(0, 2).toUpperCase()}</div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-handle">@{user?.username}</div>
          <div className="profile-stats">
            <div className="pstat">
              <span className="pstat-val">{fc}</span>
              <span className="pstat-label">Friends</span>
            </div>
            <div className="pstat-div" />
            <div className="pstat">
              <span className="pstat-val">{user?.postsToday || 0}</span>
              <span className="pstat-label">Today</span>
            </div>
            <div className="pstat-div" />
            <div className="pstat">
              <span className="pstat-val">{limit}</span>
              <span className="pstat-label">Limit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Posting status */}
      <div className={`scard status-card ${status.allowed ? "status-ok" : "status-blocked"}`}>
        <div className="status-icon">{status.allowed ? "✓" : "✕"}</div>
        <div>
          <div className="status-title">{status.allowed ? "You can post" : "Posting restricted"}</div>
          <div className="status-sub">
            {status.allowed
              ? `${status.remaining} post${status.remaining === "∞" || status.remaining > 1 ? "s" : ""} remaining today`
              : status.reason === "no_friends"
              ? "Add at least 1 friend to start posting"
              : `Daily limit of ${status.limit} reached`}
          </div>
        </div>
      </div>

      {/* Posting rules */}
      <div className="scard">
        <div className="slabel">Posting rules</div>
        <div className="rules-list">
          {RULES.map((r, i) => (
            <div key={i} className="rule-item">
              <span className={`rdot ${r.dot}`} />
              <span>{r.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
