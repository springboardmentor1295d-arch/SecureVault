import api from "./client";

export const getAuditLogs = () => api.get("/api/audit");
