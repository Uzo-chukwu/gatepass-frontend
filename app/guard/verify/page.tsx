"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, KeyRound, LogIn } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/api/client";
import { gateApi, gatesApi } from "@/lib/api/endpoints";
import { formatDateTime, formatHouse } from "@/lib/utils";
import { useAsyncData } from "@/hooks/use-async-data";
import { otpSchema } from "@/schemas/forms";
import type { VisitorInvite } from "@/types/api";

type OtpValues = z.infer<typeof otpSchema>;

export default function GuardVerifyPage() {
  const [verified, setVerified] = useState<VisitorInvite | null>(null);
  const [gateId, setGateId] = useState("");
  const [checkInBusy, setCheckInBusy] = useState(false);
  const form = useForm<OtpValues>({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } });
  const gates = useAsyncData(() => gatesApi.list({ page: 1, limit: 100, isActive: true }), []);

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
    if (!gateId) {
      toast.error("Select or enter the gate ID before check-in.");
      return;
    }
    setCheckInBusy(true);
    try {
      await gateApi.checkIn({ otp, gateId });
      toast.success("Visitor checked in");
      form.reset({ otp: "" });
      setGateId("");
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
            <div className="space-y-2">
              <Label>Gate</Label>
              {gates.data?.items.length ? (
                <Select value={gateId} onValueChange={setGateId}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="Select active gate" /></SelectTrigger>
                  <SelectContent>{gates.data.items.map((gate) => <SelectItem key={gate.id} value={gate.id}>{gate.name}</SelectItem>)}</SelectContent>
                </Select>
              ) : (
                <>
                  {gates.error ? <ErrorState message={`${gates.error} Enter the gate ID manually if your admin provided one.`} /> : null}
                  <Input value={gateId} onChange={(event) => setGateId(event.target.value)} placeholder="Gate ID" />
                </>
              )}
            </div>
            <Button className="h-14 w-full text-lg" onClick={checkIn} disabled={checkInBusy}>
              <LogIn className="h-5 w-5" /> {checkInBusy ? "Checking in..." : "Check In Visitor"}
            </Button>
          </CardContent>
        </Card>
      ) : null}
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
