import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Otomatis sisipkan Bearer token di setiap request jika sudah login
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("prepmaster_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Tangani 401 Unauthorized secara global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      localStorage.removeItem("prepmaster_token");
      localStorage.removeItem("prepmaster_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
