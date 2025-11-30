const API = "http://localhost:8000/api";

export async function loginRequest(email, password) {
  const res = await fetch(`${API}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: email, password }),
  });

  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

export async function signupRequest(name, email, password, role) {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });

  if (!res.ok) throw new Error("Signup failed");
  return res.json();
}

export async function getCurrentUser() {
  const token = localStorage.getItem("finance_token");

  const res = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("Invalid token");

  return res.json();
}
