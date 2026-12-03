import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith("");
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.clear();
      window.location.assign("/login");
    }
    return Promise.reject(err);
  },
);

export default api;
