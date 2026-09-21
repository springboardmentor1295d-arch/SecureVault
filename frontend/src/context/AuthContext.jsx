import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

const TOKEN_KEY = "securevault_token";
const USER_KEY = "securevault_user";

const WARNING_TIME = 5 * 60 * 1000; // 5 minutes

function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];

    if (!payload) {
      return null;
    }

    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded =
      base64 + "=".repeat((4 - (base64.length % 4)) % 4);

    return JSON.parse(atob(padded));
  } catch (error) {
    console.error("Unable to decode JWT:", error);
    return null;
  }
}

function getTokenExpiry(token) {
  const payload = decodeJwtPayload(token);

  if (!payload?.exp) {
    return null;
  }

  return payload.exp * 1000;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const expiryTimerRef = useRef(null);
  const warningTimerRef = useRef(null);

  function clearSessionTimers() {
    if (expiryTimerRef.current) {
      clearTimeout(expiryTimerRef.current);
      expiryTimerRef.current = null;
    }

    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }

  function scheduleSessionTimers(token) {
    clearSessionTimers();

    const expiresAt = getTokenExpiry(token);

    if (!expiresAt) {
      return;
    }

    const now = Date.now();
    const timeUntilExpiry = expiresAt - now;

    // Already expired
    if (timeUntilExpiry <= 0) {
  setTimeout(() => {
    window.dispatchEvent(
      new Event("securevault-session-expired")
    );
  }, 0);

  return;
}

    // Show warning 5 minutes before expiry.
    // If the token expires in less than 5 minutes,
    // show the warning immediately.
    const warningDelay = Math.max(
      timeUntilExpiry - WARNING_TIME,
      0
    );

    warningTimerRef.current = setTimeout(() => {
  window.dispatchEvent(
    new Event("securevault-session-expiring")
  );
}, warningDelay);

    // When the token actually expires
    expiryTimerRef.current = setTimeout(() => {
      window.dispatchEvent(
        new Event("securevault-session-expired")
      );
    }, timeUntilExpiry);
  }

  // Restore session when application starts
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);

    if (storedToken) {
      const expiresAt = getTokenExpiry(storedToken);

      // If token is already expired, don't restore it.
      if (expiresAt && expiresAt <= Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } else {
        try {
          setUser(
            storedUser
              ? JSON.parse(storedUser)
              : null
          );

          scheduleSessionTimers(storedToken);
        } catch {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }
    }

    setInitializing(false);

    return () => {
      clearSessionTimers();
    };
  }, []);

  async function login({ email, password }) {
    const data = await loginUser({
      email,
      password,
    });

    if (data?.token) {
      const loggedInUser = {
        email,
      };

      localStorage.setItem(
        TOKEN_KEY,
        data.token
      );

      localStorage.setItem(
        USER_KEY,
        JSON.stringify(loggedInUser)
      );

      setUser(loggedInUser);

      // Start fresh session timers
      scheduleSessionTimers(data.token);

      // Clear any previous session warning state
      window.dispatchEvent(
        new Event("securevault-session-restored")
      );
    }

    return data;
  }

  async function register({
    name,
    email,
    password,
  }) {
    const data = await registerUser({
      name,
      email,
      password,
    });

    return data;
  }

  function logout() {
    clearSessionTimers();

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    setUser(null);

    window.dispatchEvent(
      new Event("securevault-session-restored")
    );
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    initializing,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return ctx;
}