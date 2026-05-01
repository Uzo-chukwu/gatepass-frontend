"use client";

import { KeyRound, LayoutDashboard, LogOut } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

export default function GuardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      role="GUARD"
      compact
      nav={[
        { href: "/guard/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/guard/verify", label: "Verify OTP", icon: KeyRound },
        { href: "/guard/check-out", label: "Check Out", icon: LogOut },
      ]}
    >
      {children}
    </AppShell>
  );
}
