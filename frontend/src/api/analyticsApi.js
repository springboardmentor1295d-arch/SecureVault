import api from "./client";

export const getAnalyticsDashboard = () => {
  return api.get("/api/analytics/dashboard");
};