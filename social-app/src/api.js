const BASE_URL = "http://localhost:5000";

export async function apiRequest(endpoint, method = "GET", body = null, token = null) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : null,
  });

  return res.json();
}