import { useState } from "react";
import { useUser } from "../context/UserContext";

export default function Auth() {
  const { login, register, authError } = useUser();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    let result;
    if (isLogin) {
      result = await login(form.email, form.password);
    } else {
      if (!form.name || !form.username || !form.email || !form.password) {
        setError("All fields are required.");
        setLoading(false);
        return;
      }
      result = await register(form.name, form.username, form.email, form.password);
    }

    if (!result.success) setError(result.message);
    setLoading(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-dot" />
          <span className="auth-brand-name">Vibe</span>
        </div>
        <div className="auth-title">{isLogin ? "Welcome back" : "Create account"}</div>
        <div className="auth-sub">{isLogin ? "Sign in to your account" : "Join the community"}</div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label className="form-label">Full name</label>
                <input className="form-input" name="name" placeholder="Aarav Mehta" value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-input" name="username" placeholder="aarav.mehta" value={form.username} onChange={handleChange} />
              </div>
            </>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button className="auth-switch-btn" onClick={() => { setIsLogin(!isLogin); setError(""); }}>
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
