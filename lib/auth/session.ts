import type { CurrentUser, Role } from "@/types/api";

const TOKEN_KEY = "gatepass.token";
const USER_KEY = "gatepass.user";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): CurrentUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CurrentUser;
  } catch {
    clearSession();
    return null;
  }
}

export function setSession(token: string, user: CurrentUser) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function updateStoredUser(user: CurrentUser) {
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function roleHome(role: Role) {
  const homes: Record<Role, string> = {
    ADMIN: "/admin/dashboard",
    RESIDENT: "/resident/dashboard",
    GUARD: "/guard/dashboard",
  };
  return homes[role];
}
