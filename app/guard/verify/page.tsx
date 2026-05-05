"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, KeyRound, LogIn } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { GuardGateDialog } from "@/components/layout/guard-gate-selector";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/api/client";
import { gateApi } from "@/lib/api/endpoints";
import { formatDateTime, formatHouse } from "@/lib/utils";
import { useGuardGate } from "@/hooks/use-guard-gate";
import { otpSchema } from "@/schemas/forms";
import type { VisitorInvite } from "@/types/api";

type OtpValues = z.infer<typeof otpSchema>;

export default function GuardVerifyPage() {
  const [verified, setVerified] = useState<VisitorInvite | null>(null);
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [gateDialogOpen, setGateDialogOpen] = useState(false);
  const form = useForm<OtpValues>({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } });
  const { gates, selectedGate, loading: gatesLoading, error: gatesError } = useGuardGate();

  async function verify(values: OtpValues) {
    setVerified(null);
    try {
      const invite = await gateApi.verifyOtp(values.otp);
      setVerified(invite);
      toast.success("OTP verified");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function checkIn() {
    const otp = form.getValues("otp");
    if (!selectedGate) {
      toast.error("Select your current gate before check-in.");
      setGateDialogOpen(true);
      return;
    }
    setCheckInBusy(true);
    try {
      await gateApi.checkIn({ otp, gateId: selectedGate.gateId });
      toast.success("Visitor checked in");
      form.reset({ otp: "" });
      setVerified(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCheckInBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Verify OTP" description="Enter the visitor OTP, confirm details, then check the visitor in." />
      <Card>
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={form.handleSubmit(verify)}>
            <div className="space-y-2 text-center">
              <Label htmlFor="otp" className="text-base">Visitor OTP</Label>
              <Input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className="h-20 text-center text-4xl font-black tracking-[0.35em]"
                {...form.register("otp")}
                onChange={(event) => form.setValue("otp", event.target.value.replace(/\D/g, "").slice(0, 6), { shouldValidate: true })}
              />
              {form.formState.errors.otp ? <p className="text-sm text-destructive">{form.formState.errors.otp.message}</p> : null}
            </div>
            <Button className="h-14 w-full text-lg" disabled={form.formState.isSubmitting}>
              <KeyRound className="h-5 w-5" /> {form.formState.isSubmitting ? "Verifying..." : "Verify OTP"}
            </Button>
          </form>
        </CardContent>
      </Card>
      {verified ? (
        <Card className="border-emerald-300 dark:border-emerald-900">
          <CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" /> Visitor confirmed</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Info label="Visitor" value={`${verified.visitorName} (${verified.visitorPhone})`} />
              <Info label="Purpose" value={verified.purpose} />
              <Info label="Resident" value={verified.resident.fullName} />
              <Info label="House" value={formatHouse(verified.house)} />
              <Info label="Valid from" value={formatDateTime(verified.validFrom)} />
              <Info label="Valid until" value={formatDateTime(verified.validUntil)} />
            </div>
            <GateCheckInState
              loading={gatesLoading}
              error={gatesError}
              gateCount={gates.length}
              gateName={selectedGate?.gateName}
              onChangeGate={() => setGateDialogOpen(true)}
            />
            <Button className="h-14 w-full text-lg" onClick={checkIn} disabled={checkInBusy || gatesLoading || !selectedGate}>
              <LogIn className="h-5 w-5" /> {checkInBusy ? "Checking in..." : "Check In Visitor"}
            </Button>
          </CardContent>
        </Card>
      ) : null}
      <GuardGateDialog open={gateDialogOpen} onOpenChange={setGateDialogOpen} />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-secondary/50 p-3">
      <div className="text-xs font-medium uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}

function GateCheckInState({
  loading,
  error,
  gateCount,
  gateName,
  onChangeGate,
}: {
  loading: boolean;
  error: string | null;
  gateCount: number;
  gateName?: string;
  onChangeGate: () => void;
}) {
  if (loading) {
    return <Info label="Current gate" value="Loading gates..." />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  if (gateCount === 0) {
    return <EmptyState title="No active gates available. Ask an admin to create a gate." />;
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-secondary/50 p-4 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="text-xs font-medium uppercase text-muted-foreground">Current gate</div>
        <div className="mt-1 text-xl font-bold">{gateName ?? "Not selected"}</div>
      </div>
      <Button type="button" variant="outline" onClick={onChangeGate}>
        {gateName ? "Change Gate" : "Select Gate"}
      </Button>
    </div>
  );
}
