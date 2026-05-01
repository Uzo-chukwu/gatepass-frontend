"use client";

import { ClipboardList, Home, LayoutDashboard, Users, DoorOpen } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      role="ADMIN"
      nav={[
        { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/houses", label: "Houses", icon: Home },
        { href: "/admin/gates", label: "Gates", icon: DoorOpen },
        { href: "/admin/access-logs", label: "Access Logs", icon: ClipboardList },
      ]}
    >
      {children}
    </AppShell>
  );
}
