import { useUser } from "./context/UserContext";
import { UserProvider } from "./context/UserContext";
import Feed from "./pages/Feed";
import Auth from "./pages/Auth";
import "./App.css";

function AppInner() {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="brand-dot" style={{ width: 12, height: 12 }} />
        <span style={{ fontFamily: "Fraunces, serif", fontSize: 22, marginLeft: 10 }}>Vibe</span>
      </div>
    );
  }

  return user ? <Feed /> : <Auth />;
}

export default function App() {
  return (
    <UserProvider>
      <div className="app">
        <AppInner />
      </div>
    </UserProvider>
  );
}
