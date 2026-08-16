import api from "./client";

export const getSentShares = () => api.get("/api/share/sent");

export const shareCredential = (payload) => api.post("/api/share", payload);
export const getReceivedShares = () => api.get("/api/share/received");
export const updateShare = (id, payload) => api.put(`/api/share/${id}`, payload);
export const revokeShare = (id) => api.delete(`/api/share/${id}`);

