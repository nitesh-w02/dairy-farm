import axios from "axios";
import { toast } from "react-toastify";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    const selectedFarm = localStorage.getItem("activeFarmId");
    if (selectedFarm && !config.url?.endsWith("/auth/me")) config.headers["X-Farm-Id"] = selectedFarm;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    toast.error(err.response?.data?.message || "Server error");
    return Promise.reject(err);
  }
);

export default api;
