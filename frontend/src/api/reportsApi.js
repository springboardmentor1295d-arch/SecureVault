import api from "./client";

export const getPasswordHealth = () =>
  api.get("/api/reports/password-health");

export const getSecuritySummary = () =>
  api.get("/api/reports/security-summary");

export const getLoginActivity = () =>
  api.get("/api/reports/login-activity");
