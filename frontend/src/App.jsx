import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import SessionExpiredModal from "./components/SessionExpiredModal";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Vault from "./pages/Vault";
import AddCredential from "./pages/AddCredential";
import EditCredential from "./pages/EditCredential";
import CredentialDetails from "./pages/CredentialDetails";
import Trash from "./pages/Trash";
import PasswordGenerator from "./pages/PasswordGenerator";
import PasswordStrength from "./pages/PasswordStrength";
import SharedCredentials from "./pages/SharedCredentials";
import SharedByMe from "./pages/SharedByMe";
import AuditLogs from "./pages/AuditLogs";
import SessionExpiringBanner from "./components/SessionExpiringBanner";

export default function App() {

  const { isAuthenticated, initializing } = useAuth();

  const navigate = useNavigate();

  const [sessionExpired, setSessionExpired] =
    useState(false);

  useEffect(() => {

    function handleSessionExpired() {
      setSessionExpired(true);
    }

    window.addEventListener(
      "securevault-session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "securevault-session-expired",
        handleSessionExpired
      );
    };

  }, []);

  function handleLoginAgain() {

    localStorage.removeItem("securevault_token");
    localStorage.removeItem("securevault_user");

    sessionStorage.removeItem(
      "securevault_session_expired"
    );

    setSessionExpired(false);

    navigate("/login", { replace: true });
  }

  return (
    <>
      <Routes>

        <Route
          path="/"
          element={
            initializing ? null : (
              <Navigate
                to={
                  isAuthenticated
                    ? "/dashboard"
                    : "/login"
                }
                replace
              />
            )
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vault"
          element={
            <ProtectedRoute>
              <Vault />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shared-by-me"
          element={
            <ProtectedRoute>
              <SharedByMe />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vault/add"
          element={
            <ProtectedRoute>
              <AddCredential />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vault/:id"
          element={
            <ProtectedRoute>
              <CredentialDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vault/:id/edit"
          element={
            <ProtectedRoute>
              <EditCredential />
            </ProtectedRoute>
          }
        />

        <Route
          path="/trash"
          element={
            <ProtectedRoute>
              <Trash />
            </ProtectedRoute>
          }
        />

        <Route
          path="/generator"
          element={
            <ProtectedRoute>
              <PasswordGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/password-strength"
          element={
            <ProtectedRoute>
              <PasswordStrength />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shared"
          element={
            <ProtectedRoute>
              <SharedCredentials />
            </ProtectedRoute>
          }
        />

        <Route
          path="/audit-logs"
          element={
            <ProtectedRoute>
              <AuditLogs />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

      {sessionExpired && (
        <SessionExpiredModal
          onLogin={handleLoginAgain}
        />
      )}
    </>
  );
}