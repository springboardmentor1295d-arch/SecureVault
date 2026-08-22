import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login({ setRoute }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); 
    setError(""); 
    setBusy(true);
    try { 
      await login({ email, password }); 
      setRoute("dashboard"); 
      window.history.pushState({}, "", "/dashboard"); 
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setBusy(false); 
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-art">
        <div className="logo-big"><ShieldCheck size={42}/></div>
        <h1>SecureVault</h1>
        <p>Secure credentials. Controlled sharing. Complete visibility.</p>
        <div className="auth-points">
          <span>✓ JWT authentication</span>
          <span>✓ AES encrypted credentials</span>
          <span>✓ Permission-based sharing</span>
        </div>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in</h2>
        <p className="muted">Use your existing SecureVault account.</p>
        {error && <div className="alert error">{error}</div>}
        <label>
          Email
          <input 
            type="email"
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            placeholder="user@example.com" 
            required
          />
        </label>
        <label>
          Password
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            placeholder="Your password" 
            required
          />
        </label>
        <button className="primary full" disabled={busy}>
          {busy ? "Signing in..." : "Login securely"}
        </button>
        <button type="button" className="link-btn" onClick={() => setRoute("register")}>
          Create new account
        </button>
        {/* <div className="demo-note">Backend: http://localhost:8081 • JWT protected</div> */}
      </form>
    </div>
  );
}