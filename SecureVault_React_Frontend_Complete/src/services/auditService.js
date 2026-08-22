const API_BASE = "http://localhost:8081/api/audit";

const getHeaders = () => {
  let token =
    localStorage.getItem("sv_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    "";

  if (!token) {
    const userStr = localStorage.getItem("user") || localStorage.getItem("sv_user");
    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);
        token = userObj.token || userObj.jwt || userObj.accessToken || "";
      } catch (e) {}
    }
  }

  if (typeof token === "string") {
    token = token.trim().replace(/^"|"$/g, "");
  }

  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : ""
  };
};

export async function getMyAuditLogs() {
  const res = await fetch(`${API_BASE}/my-logs`, {
    method: "GET",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session Expired. Please login again.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to load audit logs");
  }

  return json.data || [];
}