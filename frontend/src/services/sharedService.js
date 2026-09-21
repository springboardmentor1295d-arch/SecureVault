import api from "./api";

export async function getReceivedShares() {
  const response = await api.get("/share/received");
  return response.data.data;
}
export async function getSentShares() {
  const response = await api.get("/share/sent");

  return response.data.data;
}

export async function updateSharePermission(shareId, permission) {
  const response = await api.put(`/share/${shareId}`, {
    permission,
  });

  return response.data;
}

export async function revokeShare(shareId) {
  const response = await api.delete(`/share/${shareId}`);

  return response.data;
}

export async function searchUserByEmail(email) {
  const response = await api.get("/user/search", {
    params: { email },
  });

  return response.data;
}

export async function shareCredential(payload) {
  const response = await api.post("/share", payload);
  return response.data;
}