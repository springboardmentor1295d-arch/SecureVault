import api from "./client";

export const registerUser = (payload) => api.post("/api/auth/register", payload);
export const loginUser = (payload) => api.post("/api/auth/login", payload);

// Password recovery endpoints are kept because they are part of the required
// authentication UI. Verify their exact Spring Boot mappings before production use.
export const forgotPassword = (payload) =>
  api.post("/api/auth/forgot-password", payload);
export const resetPassword = (payload) =>
  api.post("/api/auth/reset-password", payload);

export const verifyMfa = (payload) => api.post("/api/auth/mfa/verify", payload);
export const getMfaStatus = () => api.get("/api/auth/mfa/status");
export const enableMfa = () => api.post("/api/auth/mfa/enable");
export const disableMfa = () => api.post("/api/auth/mfa/disable");
export const getProfile = () => api.get("/api/auth/profile");
