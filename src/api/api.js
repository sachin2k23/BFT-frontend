import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api", // your FastAPI base URL
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("finance_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
