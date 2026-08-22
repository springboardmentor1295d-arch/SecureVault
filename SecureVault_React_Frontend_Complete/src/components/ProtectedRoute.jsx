import React from "react";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { authenticated } = useAuth();
  if (!authenticated) return <LoginRedirect />;
  return children;
}

function LoginRedirect() {
  window.history.replaceState({}, "", "/login");
  window.dispatchEvent(new PopStateEvent("popstate"));
  return null;
}