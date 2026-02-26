import axios from "axios";
import { setupAuthInterceptors } from "./interceptors/auth.interceptor";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Setup global interceptors
setupAuthInterceptors(http);
