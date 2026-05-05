import axios, { AxiosError } from "axios";
import { clearSession, getToken } from "@/lib/auth/session";
import type { ApiErrorBody } from "@/types/api";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000",
  headers: { "Content-Type": "application/json" },
});

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) return `Unable to connect to server at ${apiBaseUrl}. Make sure the backend is running.`;
    if (error.response.status === 429) return "Too many OTP attempts. Please wait and try again.";
    const message = error.response.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
    if (error.response.status === 403) return "You do not have permission to perform this action.";
    if (error.response.status === 404) return "The requested record was not found.";
  }
  return "Something went wrong. Please try again.";
}
