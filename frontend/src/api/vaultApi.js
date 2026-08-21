import api from "./client";

export const getVault = (params = {}) => api.get("/api/vault", { params });
export const getCredential = (id) => api.get(`/api/vault/${id}`);
export const createCredential = (payload) => api.post("/api/vault", payload);
export const updateCredential = (id, payload) => api.put(`/api/vault/${id}`, payload);
export const deleteCredential = (id) => api.delete(`/api/vault/${id}`);
export const restoreCredential = (id) => api.put(`/api/vault/${id}/restore`);
export const getRecycleBin = () => api.get("/api/vault/recycle-bin");
export const permanentlyDeleteCredential = (id) => api.delete(`/api/vault/${id}/permanent`);
export const searchCredentials = (keyword) =>
  api.get("/api/vault/search", { params: { keyword } });
export const getCategories = () => api.get("/api/vault/categories");
export const toggleFavorite = (id) =>
  api.put(`/api/vault/${id}/favorite`);