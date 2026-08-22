import React, { createContext, useContext, useMemo, useState } from "react";
import { login as doLogin, logout as doLogout, isLoggedIn } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(isLoggedIn());
  const [userId, setUserId] = useState(() => localStorage.getItem("sv_userId"));
  const [email, setEmail] = useState(() => localStorage.getItem("sv_email"));

  const login = async (payload) => {
    const data = await doLogin(payload);
    setAuthenticated(true);
    setUserId(data.userId || localStorage.getItem("sv_userId"));
    setEmail(data.email || localStorage.getItem("sv_email") || payload.email);
    return data;
  };

  const logout = () => {
    doLogout();
    setAuthenticated(false);
    setUserId(null);
    setEmail(null);
  };

  const value = useMemo(
    () => ({ authenticated, userId, email, login, logout }),
    [authenticated, userId, email]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}