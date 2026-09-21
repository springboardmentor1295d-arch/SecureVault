import api from "./api";

export async function getDashboardData() {
  const response = await api.get("/vault/dashboard");

  return response.data.data;
}