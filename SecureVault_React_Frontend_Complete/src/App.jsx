import React, { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Vault from "./pages/Vault";
import Trash from "./pages/Trash";
import Sharing from "./pages/Sharing";
import Dashboard from "./pages/Dashboard";
import Security from "./pages/Security"; // <-- 1. Security component import 
import PasswordGenerator from "./components/PasswordGenerator";
import MFA from "./pages/MFA";

function Router() {
  const { authenticated } = useAuth();

  const [route, setRoute] = useState(() => {
    const path = window.location.pathname.replace("/", "");
    if (!authenticated) {
      return path === "register" ? "register" : "login";
    }
    return path || "dashboard";
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace("/", "");
      if (!authenticated) {
        setRoute(path === "register" ? "register" : "login");
      } else {
        setRoute(path || "dashboard");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [authenticated]);

  if (!authenticated) {
    if (route === "register") {
      return <Register setRoute={setRoute} />;
    }
    return <Login setRoute={setRoute} />;
  }

  // Authenticated pages mapping
  const content = {
    dashboard: <Dashboard />,
    vault: <Vault />,
    trash: <Trash />,
    generator: (
      <div className="two-col">
        <div><PasswordGenerator /></div>
        <div className="panel">
          <span className="eyebrow">SECURITY TIP</span>
          <h2>Generate, then store securely</h2>
          <p className="muted">
            The generator creates the password in the browser. When you save a credential, the Spring Boot backend encrypts it via AES and persists it.
          </p>
        </div>
      </div>
    ),
    sharing: <Sharing />,
    security: <Security />, // <-- 2. Yahan <Dashboard security /> ko badal kar <Security /> karein
    mfa: <MFA />
  }[route] || <Dashboard />;

  return <Layout route={route} setRoute={setRoute}>{content}</Layout>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}