import React, { useState } from "react";
import { register } from "../services/authService";

export default function Register({ setRoute }) {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [msg, setMsg] = useState(""); 
  const [error, setError] = useState(""); 
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      setMsg("Registration successful. Login to continue.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page simple">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">SECUREVAULT</span>
        <h2>Create account</h2>
        <p className="muted">Register a new vault user.</p>
        {msg && <div className="alert success">{msg}</div>}
        {error && <div className="alert error">{error}</div>}
        <label>
          Full name
          <input 
            value={form.fullName} 
            onChange={e => setForm({ ...form, fullName: e.target.value })} 
            required
          />
        </label>
        <label>
          Email
          <input 
            type="email" 
            value={form.email} 
            onChange={e => setForm({ ...form, email: e.target.value })} 
            required
          />
        </label>
        <label>
          Password
          <input 
            type="password" 
            value={form.password} 
            onChange={e => setForm({ ...form, password: e.target.value })} 
            required
          />
        </label>
        <button className="primary full" disabled={busy}>
          {busy ? "Creating..." : "Create account"}
        </button>
        <button type="button" className="link-btn" onClick={() => setRoute("login")}>
          Back to login
        </button>
      </form>
    </div>
  );
}