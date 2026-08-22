import React from "react";
import { LayoutDashboard, LockKeyhole, Share2, ShieldCheck, LogOut, KeyRound, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout({ route, setRoute, children }) {
  const { email, logout } = useAuth();

  const nav = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["vault", "Vault", LockKeyhole],
    ["trash", "Trash", Trash2],
    ["generator", "Password Generator", KeyRound],
    ["sharing", "Sharing", Share2],
    ["security", "Security", ShieldCheck]
  ];

  const go = (r) => { 
    setRoute(r); 
    window.history.pushState({}, "", `/${r}`); 
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div><b>SecureVault</b><small>Secure credential manager</small></div>
        </div>

        <div className="nav-title">WORKSPACE</div>

        {nav.map(([id, label, Icon]) => (
          <button 
            key={id} 
            className={`nav-item ${route === id ? "active" : ""}`} 
            onClick={() => go(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="user-chip">
            <div className="avatar">{(email || "U")[0].toUpperCase()}</div>
            <div>
              <b>{email || "Authenticated user"}</b>
              <small>JWT session</small>
            </div>
          </div>
          <button className="nav-item logout" onClick={() => { logout(); go("login"); }}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">SECUREVAULT</span>
            <h1>{labelFor(route)}</h1>
          </div>
          <div className="secure-pill"><span className="dot" /> JWT Protected</div>
        </header>

        <section className="content">{children}</section>
      </main>
    </div>
  );
}

function labelFor(route) {
  return {
    dashboard: "Security Overview",
    vault: "Password Vault",
    trash: "Trash & Recovery",
    generator: "Password Generator",
    sharing: "Credential Sharing",
    security: "Security Center",
    login: "Login"
  }[route] || "SecureVault";
}