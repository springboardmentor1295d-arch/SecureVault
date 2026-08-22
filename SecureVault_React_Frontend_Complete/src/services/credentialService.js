const API_BASE = "http://localhost:8081/api/vault";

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
        const parsed = JSON.parse(userStr);
        token = parsed.token || parsed.jwt || parsed.accessToken || "";
      } catch (e) {
        token = "";
      }
    }
  }

  if (typeof token === "string") {
    token = token.trim();
    if (token.startsWith('"') && token.endsWith('"')) {
      token = token.slice(1, -1);
    }
  }

  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : ""
  };
};

export async function listCredentials() {
  const res = await fetch(`${API_BASE}/all`, {
    method: "GET",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new Error("Session expired. Please logout and login again.");
  }
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to load credentials");
  }
  return json.data || [];
}

export async function getTrash() {
  const res = await fetch(`${API_BASE}/trash`, {
    method: "GET",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new Error("Session expired. Please logout and login again.");
  }
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to load trash items");
  }
  return json.data || [];
}

export async function createCredential(data) {
  const res = await fetch(`${API_BASE}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data)
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session expired. Please logout and login again.");
  if (res.status === 403) throw new Error(json.message || "Access denied.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to create credential");
  }
  return json;
}

export async function updateCredential(id, data) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data)
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new Error("Session expired. Please logout and login again.");
  }
  if (res.status === 403) {
    throw new Error(json.message || "Access Denied: You do not have EDIT permission for this credential.");
  }
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to update credential");
  }
  return json;
}

export async function deleteCredential(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session expired. Please logout and login again.");
  if (res.status === 403) throw new Error(json.message || "Only the owner can delete this credential.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to delete credential");
  }
  return json;
}

export async function restoreCredential(id) {
  const res = await fetch(`${API_BASE}/${id}/restore`, {
    method: "PUT",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session expired. Please logout and login again.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to restore credential");
  }
  return json;
}

export async function permanentDeleteCredential(id) {
  const res = await fetch(`${API_BASE}/${id}/permanent`, {
    method: "DELETE",
    headers: getHeaders()
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Session expired. Please logout and login again.");
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to permanently delete credential");
  }
  return json;
}

export async function toggleFavorite(credentialId) {
  const res = await fetch(`${API_BASE}/${credentialId}/favorite`, {
    method: "PATCH",
    headers: getHeaders()
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Failed to update favorite status");
  }
  return json.data;
}