"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Home, Plus } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api/client";
import { housesApi } from "@/lib/api/endpoints";
import { useAsyncData } from "@/hooks/use-async-data";
import { houseSchema } from "@/schemas/forms";
import type { House } from "@/types/api";

type Values = z.infer<typeof houseSchema>;
const all = "ALL";

export default function HousesPage() {
  const [page, setPage] = useState(1);
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined);
  const [editing, setEditing] = useState<House | null>(null);
  const [open, setOpen] = useState(false);
  const houses = useAsyncData(() => housesApi.list({ page, limit: 20, isActive }), [page, isActive]);
  const form = useForm<Values>({ resolver: zodResolver(houseSchema), defaultValues: { houseNumber: "", streetName: "", description: "" } });

  function beginEdit(house: House) {
    setEditing(house);
    form.reset({ houseNumber: house.houseNumber, streetName: house.streetName, description: house.description ?? "" });
    setOpen(true);
  }

  function beginCreate() {
    setEditing(null);
    form.reset({ houseNumber: "", streetName: "", description: "" });
    setOpen(true);
  }

  async function submit(values: Values) {
    try {
      if (editing) await housesApi.update(editing.id, values);
      else await housesApi.create(values);
      toast.success(editing ? "House updated" : "House created");
      setOpen(false);
      await houses.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function setActive(house: House, active: boolean) {
    try {
      await housesApi.setActive(house.id, active);
      toast.success(active ? "House activated" : "House deactivated");
      await houses.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Houses"
        description="Manage estate houses available for resident assignment."
        actions={<Button onClick={beginCreate}><Plus className="h-4 w-4" /> Add house</Button>}
      />
      <div className="max-w-xs">
        <Select value={isActive === undefined ? all : String(isActive)} onValueChange={(value) => { setPage(1); setIsActive(value === all ? undefined : value === "true"); }}>
          <SelectTrigger><SelectValue placeholder="Filter status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={all}>All houses</SelectItem>
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {houses.loading ? <LoadingTable /> : houses.error ? <ErrorState message={houses.error} /> : houses.data && houses.data.items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>House</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {houses.data.items.map((house) => (
                <TableRow key={house.id}>
                  <TableCell><div className="font-medium">{house.houseNumber}</div><div className="text-xs text-muted-foreground">{house.streetName}</div></TableCell>
                  <TableCell>{house.description || "No description"}</TableCell>
                  <TableCell><StatusBadge status={house.isActive ? "ACTIVE_USER" : "INACTIVE_USER"} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => beginEdit(house)}>Edit</Button>
                      <ConfirmDialog title={house.isActive ? "Deactivate house?" : "Activate house?"} description="This changes whether residents can use this house for access workflows." onConfirm={() => setActive(house, !house.isActive)}>
                        <Button variant={house.isActive ? "destructive" : "outline"} size="sm">{house.isActive ? "Deactivate" : "Activate"}</Button>
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination meta={houses.data.meta} onPageChange={setPage} />
        </div>
      ) : <EmptyState title="No houses found" description="Add houses before creating resident users." icon={Home} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit house" : "Create house"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
            <div className="space-y-2"><Label htmlFor="houseNumber">House number</Label><Input id="houseNumber" {...form.register("houseNumber")} />{form.formState.errors.houseNumber ? <p className="text-sm text-destructive">{form.formState.errors.houseNumber.message}</p> : null}</div>
            <div className="space-y-2"><Label htmlFor="streetName">Street name</Label><Input id="streetName" {...form.register("streetName")} />{form.formState.errors.streetName ? <p className="text-sm text-destructive">{form.formState.errors.streetName.message}</p> : null}</div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" {...form.register("description")} /></div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Saving..." : "Save house"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
