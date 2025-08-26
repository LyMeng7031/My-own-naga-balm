import axios from "axios";
import { getValidToken } from "./auth";

// Environment-based configuration for API base URL
const getApiBaseUrl = () => {
  // In browser, use relative URL for same-origin requests
  if (typeof window !== "undefined") return "/api";

  // For server-side rendering, determine the base URL
  // In production, use Vercel's environment variable or construct from VERCEL_URL
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/api`;
  }

  // Default to local development
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor to add auth token to requests
api.interceptors.request.use(
  async (config) => {
    // Skip token check for auth-related endpoints
    if (config.url?.includes("/auth/")) {
      return config;
    }

    const token = await getValidToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If the error is 401, clear tokens and redirect will be handled by AuthWrapper
    if (error.response?.status === 401) {
      console.error("Unauthorized - redirecting to login");
    }
    return Promise.reject(error);
  }
);

export default api;
