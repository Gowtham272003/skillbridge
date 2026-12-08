import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8082/api",
});

// attach the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// if the token is expired/invalid, go back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/auth/")) {
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// turns a backend error into a readable message
export const getError = (err) => {
  const data = err.response?.data;
  if (data?.errors) return Object.values(data.errors).join(", ");
  return data?.message || "Something went wrong (is the backend running?)";
};

export default api;