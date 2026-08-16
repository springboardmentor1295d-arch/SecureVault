import api from "./client";

export const generatePassword = (payload) => api.post("/api/password/generate", payload);
export const analyzePassword = (payload) => api.post("/api/password/strength", payload);
