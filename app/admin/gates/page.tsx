"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { DoorOpen, Plus } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getErrorMessage } from "@/lib/api/client";
import { gatesApi } from "@/lib/api/endpoints";
import { useAsyncData } from "@/hooks/use-async-data";
import { gateSchema } from "@/schemas/forms";
import type { Gate } from "@/types/api";

type Values = z.infer<typeof gateSchema>;
const all = "ALL";

export default function GatesPage() {
  const [page, setPage] = useState(1);
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined);
  const [editing, setEditing] = useState<Gate | null>(null);
  const [open, setOpen] = useState(false);
  const gates = useAsyncData(() => gatesApi.list({ page, limit: 20, isActive }), [page, isActive]);
  const form = useForm<Values>({ resolver: zodResolver(gateSchema), defaultValues: { name: "" } });

  function showForm(gate?: Gate) {
    setEditing(gate ?? null);
    form.reset({ name: gate?.name ?? "" });
    setOpen(true);
  }

  async function submit(values: Values) {
    try {
      if (editing) await gatesApi.update(editing.id, values);
      else await gatesApi.create(values);
      toast.success(editing ? "Gate updated" : "Gate created");
      setOpen(false);
      await gates.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function setActive(gate: Gate, active: boolean) {
    try {
      await gatesApi.setActive(gate.id, active);
      toast.success(active ? "Gate activated" : "Gate deactivated");
      await gates.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Gates" description="Manage physical estate gates." actions={<Button onClick={() => showForm()}><Plus className="h-4 w-4" /> Add gate</Button>} />
      <div className="max-w-xs">
        <Select value={isActive === undefined ? all : String(isActive)} onValueChange={(value) => { setPage(1); setIsActive(value === all ? undefined : value === "true"); }}>
          <SelectTrigger><SelectValue placeholder="Filter status" /></SelectTrigger>
          <SelectContent><SelectItem value={all}>All gates</SelectItem><SelectItem value="true">Active</SelectItem><SelectItem value="false">Inactive</SelectItem></SelectContent>
        </Select>
      </div>
      {gates.loading ? <LoadingTable /> : gates.error ? <ErrorState message={gates.error} /> : gates.data && gates.data.items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader><TableRow><TableHead>Gate</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {gates.data.items.map((gate) => (
                <TableRow key={gate.id}>
                  <TableCell className="font-medium">{gate.name}</TableCell>
                  <TableCell><StatusBadge status={gate.isActive ? "ACTIVE_USER" : "INACTIVE_USER"} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => showForm(gate)}>Edit</Button>
                      <ConfirmDialog title={gate.isActive ? "Deactivate gate?" : "Activate gate?"} description="Only active gates can be selected during check-in." onConfirm={() => setActive(gate, !gate.isActive)}>
                        <Button variant={gate.isActive ? "destructive" : "outline"} size="sm">{gate.isActive ? "Deactivate" : "Activate"}</Button>
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination meta={gates.data.meta} onPageChange={setPage} />
        </div>
      ) : <EmptyState title="No gates found" description="Create at least one active gate so guards can check visitors in." icon={DoorOpen} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit gate" : "Create gate"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
            <div className="space-y-2"><Label htmlFor="name">Gate name</Label><Input id="name" {...form.register("name")} />{form.formState.errors.name ? <p className="text-sm text-destructive">{form.formState.errors.name.message}</p> : null}</div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Saving..." : "Save gate"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
