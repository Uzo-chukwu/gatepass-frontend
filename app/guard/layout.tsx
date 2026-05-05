"use client";

import { KeyRound, LayoutDashboard, LogOut } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { GuardGateNotice, GuardGateStatus } from "@/components/layout/guard-gate-selector";
import { GuardGateProvider } from "@/hooks/use-guard-gate";

export default function GuardLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuardGateProvider>
      <AppShell
        role="GUARD"
        compact
        headerAddon={<GuardGateStatus />}
        nav={[
          { href: "/guard/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/guard/verify", label: "Verify OTP", icon: KeyRound },
          { href: "/guard/check-out", label: "Check Out", icon: LogOut },
        ]}
      >
        <GuardGateNotice />
        {children}
      </AppShell>
    </GuardGateProvider>
  );
}
