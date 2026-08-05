import { useUser } from "../context/UserContext";

export default function Navbar({ page, setPage }) {
  const { user, logout } = useUser();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-dot" />
          <span className="brand-name">Vibe</span>
        </div>
        <div className="navbar-links">
          <button
            className={`nav-link${page === "feed" ? " nav-link--active" : ""}`}
            onClick={() => setPage("feed")}
          >
            Feed
          </button>
          <button
            className={`nav-link${page === "friends" ? " nav-link--active" : ""}`}
            onClick={() => setPage("friends")}
          >
            Friends & Discover
          </button>
        </div>
        <div className="navbar-user">
          <div className="avatar avatar--sm">{user?.name?.slice(0, 2).toUpperCase()}</div>
          <span className="nav-username">{user?.name}</span>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}
