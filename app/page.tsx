"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser, roleHome } from "@/lib/auth/session";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const user = getStoredUser();
    router.replace(user ? roleHome(user.role) : "/login");
  }, [router]);

  return null;
}
