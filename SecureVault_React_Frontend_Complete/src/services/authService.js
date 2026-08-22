const AUTH_API = "http://localhost:8081/api/auth";

export async function login(credentials) {
  const res = await fetch(`${AUTH_API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials)
  });

  // Response text ke roop me pehle padhein
  const rawText = await res.text();
  
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch (e) {
    // Agar backend ne direct plain text token bheja hai
    data = { token: rawText };
  }

  if (!res.ok) {
    throw new Error(data.message || rawText || "Invalid credentials");
  }

  // Token extract karein chahe kisi bhi format me ho
  const token =
    typeof data === "string"
      ? data
      : (data.token || data.jwt || data.accessToken || data.data?.token || data.data?.jwt || data.data || rawText);

  // Email & UserId extract karein
  const userEmail = data.email || data.data?.email || credentials.email;
  const userId = data.userId || data.id || data.data?.userId || data.data?.id || "1";

  // Storage me set karein
  localStorage.setItem("sv_token", token);
  localStorage.setItem("token", token);
  localStorage.setItem("sv_email", userEmail);
  localStorage.setItem("sv_userId", String(userId));

  return { ...data, email: userEmail, userId, token };
}

export async function register(payload) {
  const res = await fetch(`${AUTH_API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch (e) {
    data = { message: rawText };
  }

  if (!res.ok) {
    throw new Error(data.message || rawText || "Registration failed");
  }
  return data;
}

export function logout() {
  localStorage.removeItem("sv_token");
  localStorage.removeItem("token");
  localStorage.removeItem("sv_userId");
  localStorage.removeItem("sv_email");
  localStorage.removeItem("sv_favs");
}

export function isLoggedIn() {
  return !!(localStorage.getItem("sv_token") || localStorage.getItem("token"));
}