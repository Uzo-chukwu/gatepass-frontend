"use client";

import { KeyRound, LayoutDashboard } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

export default function ResidentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      role="RESIDENT"
      compact
      nav={[
        { href: "/resident/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/resident/invites", label: "Invites", icon: KeyRound },
      ]}
    >
      {children}
    </AppShell>
  );
}
