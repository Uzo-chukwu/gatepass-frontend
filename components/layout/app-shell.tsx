"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn, initials } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types/api";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function AppShell({
  role,
  nav,
  children,
  compact = false,
  headerAddon,
}: {
  role: Role;
  nav: NavItem[];
  children: React.ReactNode;
  compact?: boolean;
  headerAddon?: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth(role);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  if (loading || !user) {
    return <div className="min-h-screen bg-background" />;
  }

  const navContent = (
    <>
      <div className="mb-8 flex items-center gap-3 px-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <div className="font-bold">GatePass</div>
          <div className="text-xs text-muted-foreground">Secure visitor access</div>
        </div>
      </div>
      <nav className="space-y-1">
        {nav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-secondary/40 dark:bg-background">
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden border-r bg-card p-4 lg:block", compact ? "w-64" : "w-72")}>
        {navContent}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="h-full w-72 bg-card p-4" onClick={(event) => event.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      ) : null}
      <div className={cn("lg:pl-72", compact && "lg:pl-64")}>
        <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
            <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu className="h-4 w-4" />
            </Button>
            <div className="hidden text-sm text-muted-foreground md:block">{role.charAt(0) + role.slice(1).toLowerCase()} workspace</div>
            {headerAddon ? <div className="ml-auto hidden min-w-0 md:block">{headerAddon}</div> : null}
            <div className={cn("flex items-center gap-2", !headerAddon && "ml-auto")}>
              <ThemeToggle />
              <div className="hidden items-center gap-3 rounded-full border bg-card px-3 py-1.5 md:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {initials(user.fullName)}
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-semibold">{user.fullName}</div>
                  <div className="text-xs text-muted-foreground">{user.role}</div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {headerAddon ? <div className="border-t px-4 py-2 md:hidden">{headerAddon}</div> : null}
        </header>
        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
