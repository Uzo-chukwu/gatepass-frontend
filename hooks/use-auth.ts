"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/lib/api/endpoints";
import { clearSession, getStoredUser, roleHome, updateStoredUser } from "@/lib/auth/session";
import type { CurrentUser, Role } from "@/types/api";

export function useAuth(requiredRole?: Role) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/login");
      return;
    }
    if (requiredRole && stored.role !== requiredRole) {
      router.replace(roleHome(stored.role));
      return;
    }
    setUser(stored);
    authApi
      .me()
      .then((fresh) => {
        if (!alive) return;
        const next = { ...stored, ...fresh };
        if (requiredRole && next.role !== requiredRole) {
          router.replace(roleHome(next.role));
          return;
        }
        updateStoredUser(next);
        setUser(next);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [pathname, requiredRole, router]);

  const logout = useCallback(() => {
    clearSession();
    router.replace("/login");
  }, [router]);

  return { user, loading, logout };
}
