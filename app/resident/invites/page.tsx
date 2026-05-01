"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, KeyRound, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingTable } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api/client";
import { invitesApi } from "@/lib/api/endpoints";
import { formatDateTime } from "@/lib/utils";
import { useAsyncData } from "@/hooks/use-async-data";
import { inviteSchema } from "@/schemas/forms";
import type { CreatedInvite, InviteStatus, VisitorInvite } from "@/types/api";

type Values = z.infer<typeof inviteSchema>;
const all = "ALL";

function toLocalInput(date: Date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

export default function ResidentInvitesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InviteStatus | "">("");
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const invites = useAsyncData(() => invitesApi.list({ page, limit: 20, status: status || undefined }), [page, status]);
  const now = new Date();
  const form = useForm<Values>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      visitorName: "",
      visitorPhone: "",
      purpose: "",
      validFrom: toLocalInput(now),
      validUntil: toLocalInput(new Date(now.getTime() + 4 * 60 * 60_000)),
    },
  });

  async function submit(values: Values) {
    try {
      const invite = await invitesApi.create({
        ...values,
        validFrom: new Date(values.validFrom).toISOString(),
        validUntil: new Date(values.validUntil).toISOString(),
      });
      setCreated(invite);
      setOpen(false);
      form.reset();
      toast.success("Invite created");
      await invites.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function cancel(invite: VisitorInvite) {
    try {
      await invitesApi.cancel(invite.id);
      toast.success("Invite cancelled");
      await invites.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function copyOtp() {
    if (!created?.otp) return;
    await navigator.clipboard.writeText(created.otp);
    toast.success("OTP copied");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Invites" description="Create visitor invites and manage active OTPs." actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Create invite</Button>} />
      <div className="max-w-xs">
        <Select value={status || all} onValueChange={(value) => { setPage(1); setStatus(value === all ? "" : value as InviteStatus); }}>
          <SelectTrigger><SelectValue placeholder="Filter status" /></SelectTrigger>
          <SelectContent><SelectItem value={all}>All invites</SelectItem><SelectItem value="ACTIVE">Active</SelectItem><SelectItem value="USED">Used</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem><SelectItem value="EXPIRED">Expired</SelectItem></SelectContent>
        </Select>
      </div>
      {created ? (
        <Card className="border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-50">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold">One-time visitor OTP</p>
              <div className="mt-2 text-4xl font-black tracking-[0.35em]">{created.otp}</div>
              <p className="mt-2 text-sm opacity-80">This OTP is shown only once. Share it with {created.visitorName} now.</p>
            </div>
            <Button type="button" onClick={copyOtp} className="bg-emerald-700 hover:bg-emerald-800">
              <Copy className="h-4 w-4" /> Copy OTP
            </Button>
          </CardContent>
        </Card>
      ) : null}
      {invites.loading ? <LoadingTable /> : invites.error ? <ErrorState message={invites.error} /> : invites.data && invites.data.items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader><TableRow><TableHead>Visitor</TableHead><TableHead>Purpose</TableHead><TableHead>Validity</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {invites.data.items.map((invite) => (
                <TableRow key={invite.id}>
                  <TableCell><div className="font-medium">{invite.visitorName}</div><div className="text-xs text-muted-foreground">{invite.visitorPhone}</div></TableCell>
                  <TableCell>{invite.purpose}</TableCell>
                  <TableCell><div>{formatDateTime(invite.validFrom)}</div><div className="text-xs text-muted-foreground">to {formatDateTime(invite.validUntil)}</div></TableCell>
                  <TableCell><StatusBadge status={invite.status} /></TableCell>
                  <TableCell className="text-right">
                    {invite.status === "ACTIVE" ? (
                      <ConfirmDialog title="Cancel invite?" description="The visitor will no longer be able to use this OTP." onConfirm={() => cancel(invite)}>
                        <Button variant="destructive" size="sm">Cancel</Button>
                      </ConfirmDialog>
                    ) : <span className="text-sm text-muted-foreground">No action</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination meta={invites.data.meta} onPageChange={setPage} />
        </div>
      ) : <EmptyState title="No invites found" description="Create an invite to generate a one-time OTP for your visitor." icon={KeyRound} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create invite</DialogTitle><DialogDescription>The OTP will be displayed once after creation.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="visitorName">Visitor name</Label><Input id="visitorName" {...form.register("visitorName")} />{form.formState.errors.visitorName ? <p className="text-sm text-destructive">{form.formState.errors.visitorName.message}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="visitorPhone">Visitor phone</Label><Input id="visitorPhone" {...form.register("visitorPhone")} />{form.formState.errors.visitorPhone ? <p className="text-sm text-destructive">{form.formState.errors.visitorPhone.message}</p> : null}</div>
              <div className="space-y-2 md:col-span-2"><Label htmlFor="purpose">Purpose</Label><Textarea id="purpose" {...form.register("purpose")} />{form.formState.errors.purpose ? <p className="text-sm text-destructive">{form.formState.errors.purpose.message}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="validFrom">Valid from</Label><Input id="validFrom" type="datetime-local" {...form.register("validFrom")} /></div>
              <div className="space-y-2"><Label htmlFor="validUntil">Valid until</Label><Input id="validUntil" type="datetime-local" {...form.register("validUntil")} />{form.formState.errors.validUntil ? <p className="text-sm text-destructive">{form.formState.errors.validUntil.message}</p> : null}</div>
            </div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Creating..." : "Create invite"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
