"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { authApi } from "@/lib/api/endpoints";
import { getErrorMessage } from "@/lib/api/client";
import { getStoredUser, roleHome, setSession } from "@/lib/auth/session";
import { loginSchema } from "@/schemas/forms";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  useEffect(() => {
    const user = getStoredUser();
    if (user) router.replace(roleHome(user.role));
  }, [router]);

  async function onSubmit(values: LoginValues) {
    setError(null);
    try {
      const response = await authApi.login(values);
      setSession(response.accessToken, response.user);
      toast.success("Welcome back to GatePass");
      router.replace(roleHome(response.user.role));
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <div className="grid min-h-screen lg:grid-cols-[1fr_560px]">
        <section className="hidden bg-primary text-primary-foreground lg:block">
          <div className="flex h-full flex-col justify-between p-12">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/12">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <div className="text-xl font-bold">GatePass</div>
                <div className="text-sm text-white/70">Secure visitor access for your estate</div>
              </div>
            </div>
            <div className="max-w-xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-sm text-white/80">
                <KeyRound className="h-4 w-4" />
                Role-based estate security
              </div>
              <h1 className="text-5xl font-bold leading-tight">Calm, fast access control for every gate.</h1>
              <p className="mt-5 text-lg text-white/75">
                Admins manage the estate, residents invite guests, and guards verify OTPs without friction.
              </p>
            </div>
            <div className="text-sm text-white/60">GatePass security console</div>
          </div>
        </section>
        <section className="flex items-center justify-center p-5">
          <Card className="w-full max-w-md">
            <CardHeader className="space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground lg:hidden">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <CardTitle className="text-2xl">Sign in</CardTitle>
                <CardDescription>Use your email or phone number to continue.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-2">
                  <Label htmlFor="identifier">Email or phone</Label>
                  <Input id="identifier" autoComplete="username" {...form.register("identifier")} />
                  {form.formState.errors.identifier ? <p className="text-sm text-destructive">{form.formState.errors.identifier.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
                  {form.formState.errors.password ? <p className="text-sm text-destructive">{form.formState.errors.password.message}</p> : null}
                </div>
                {error ? <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
                <Button className="w-full" size="lg" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
