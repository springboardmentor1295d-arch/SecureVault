const API_BASE = "http://localhost:8081/api/share";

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

export async function shareCredential(payload) {
  const res = await fetch(`${API_BASE}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });

  const json = await res.json().catch(() => ({}));

  if (res.status === 401) {
    throw new Error("Session Expired. Please login again.");
  }

  if (res.status === 403) {
    throw new Error(json.message || "Access Denied: Only the owner can share this credential.");
  }

  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Failed to share credential (Status: ${res.status})`);
  }

  return json;
}

export async function getSharedWithMe() {
  const res = await fetch(`${API_BASE}/received`, {
    method: "GET",
    headers: getHeaders()
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session Expired");
  if (!res.ok || json.success === false) throw new Error(json.message || "Failed to fetch");
  return json.data || [];
}

export async function getSharedByMe() {
  const res = await fetch(`${API_BASE}/sent`, {
    method: "GET",
    headers: getHeaders()
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session Expired");
  if (!res.ok || json.success === false) throw new Error(json.message || "Failed to fetch");
  return json.data || [];
}

export async function updateSharePermission(shareId, permissionType) {
  const res = await fetch(`${API_BASE}/${shareId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({
      permission: permissionType,
      permissionType: permissionType
    })
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session Expired. Please login again.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to update permission");
  }
  return json;
}

export async function revokeShare(shareId) {
  const res = await fetch(`${API_BASE}/${shareId}`, {
    method: "DELETE",
    headers: getHeaders()
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(json.message || "Failed to revoke");
  return json;
}