import axios, { AxiosError } from "axios";
import { toast } from "sonner";

const TOKEN_KEY = "educast.token";
const REMEMBER_KEY = "educast.remember";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY) ?? window.sessionStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string, remember: boolean) {
  if (typeof window === "undefined") return;
  clearStoredToken();
  if (remember) {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(REMEMBER_KEY, "1");
  } else {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(REMEMBER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let handling401 = false;

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError<{ error?: string; message?: string }>) => {
    const status = error.response?.status;
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Request failed";

    if (status === 401) {
      if (!handling401 && typeof window !== "undefined") {
        handling401 = true;
        clearStoredToken();
        // Redirect to login preserving current path.
        const here = window.location.pathname + window.location.search;
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = `/login?redirect=${encodeURIComponent(here)}`;
        }
        setTimeout(() => (handling401 = false), 1000);
      }
    } else if (status === 403) {
      toast.error("You don't have permission to do that.");
    } else if (status === 404) {
      // Route-level UI handles this.
    } else if (status && status >= 500) {
      toast.error("Server error. Please try again.");
    } else if (status && status >= 400) {
      toast.error(msg);
    }
    return Promise.reject(error);
  },
);
