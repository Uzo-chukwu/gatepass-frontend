"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Users } from "lucide-react";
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
import { housesApi, usersApi } from "@/lib/api/endpoints";
import { formatHouse } from "@/lib/utils";
import { useAsyncData } from "@/hooks/use-async-data";
import { userSchema } from "@/schemas/forms";
import type { Role, User } from "@/types/api";

type Values = z.infer<typeof userSchema>;
const all = "ALL";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState<Role | "">("");
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined);
  const [editing, setEditing] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const users = useAsyncData(() => usersApi.list({ page, limit: 20, role: role || undefined, isActive }), [page, role, isActive]);
  const houses = useAsyncData(() => housesApi.list({ page: 1, limit: 100, isActive: true }), []);
  const form = useForm<Values>({
    resolver: zodResolver(userSchema),
    defaultValues: { fullName: "", email: "", phone: "", password: "", role: "RESIDENT", houseId: "" },
  });
  const selectedRole = form.watch("role");

  function showForm(user?: User) {
    setEditing(user ?? null);
    form.reset({
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      password: "",
      role: user?.role ?? "RESIDENT",
      houseId: user?.houseId ?? "",
    });
    setOpen(true);
  }

  async function submit(values: Values) {
    if (!editing && values.password.length < 8) {
      form.setError("password", { message: "Password must be at least 8 characters" });
      return;
    }
    try {
      const payload = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        role: values.role,
        houseId: values.role === "RESIDENT" ? values.houseId : undefined,
        ...(values.password ? { password: values.password } : {}),
      };
      if (editing) await usersApi.update(editing.id, payload);
      else await usersApi.create({ ...payload, password: values.password });
      toast.success(editing ? "User updated" : "User created");
      setOpen(false);
      await users.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function setActive(user: User, active: boolean) {
    try {
      await usersApi.setActive(user.id, active);
      toast.success(active ? "User activated" : "User deactivated");
      await users.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Create residents, guards, and estate admins." actions={<Button onClick={() => showForm()}><Plus className="h-4 w-4" /> Add user</Button>} />
      <div className="grid gap-3 md:max-w-xl md:grid-cols-2">
        <Select value={role || all} onValueChange={(value) => { setPage(1); setRole(value === all ? "" : value as Role); }}>
          <SelectTrigger><SelectValue placeholder="Filter role" /></SelectTrigger>
          <SelectContent><SelectItem value={all}>All roles</SelectItem><SelectItem value="ADMIN">Admin</SelectItem><SelectItem value="RESIDENT">Resident</SelectItem><SelectItem value="GUARD">Guard</SelectItem></SelectContent>
        </Select>
        <Select value={isActive === undefined ? all : String(isActive)} onValueChange={(value) => { setPage(1); setIsActive(value === all ? undefined : value === "true"); }}>
          <SelectTrigger><SelectValue placeholder="Filter status" /></SelectTrigger>
          <SelectContent><SelectItem value={all}>All statuses</SelectItem><SelectItem value="true">Active</SelectItem><SelectItem value="false">Inactive</SelectItem></SelectContent>
        </Select>
      </div>
      {users.loading ? <LoadingTable /> : users.error ? <ErrorState message={users.error} /> : users.data && users.data.items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow><TableHead>User</TableHead><TableHead>Phone</TableHead><TableHead>Role</TableHead><TableHead>House</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {users.data.items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell><div className="font-medium">{user.fullName}</div><div className="text-xs text-muted-foreground">{user.email}</div></TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell><StatusBadge status={user.role} /></TableCell>
                  <TableCell>{user.role === "RESIDENT" ? formatHouse(user.house) : "Not required"}</TableCell>
                  <TableCell><StatusBadge status={user.isActive ? "ACTIVE_USER" : "INACTIVE_USER"} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => showForm(user)}>Edit</Button>
                      <ConfirmDialog title={user.isActive ? "Deactivate user?" : "Activate user?"} description="This changes whether the user can authenticate and perform role actions." onConfirm={() => setActive(user, !user.isActive)}>
                        <Button variant={user.isActive ? "destructive" : "outline"} size="sm">{user.isActive ? "Deactivate" : "Activate"}</Button>
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination meta={users.data.meta} onPageChange={setPage} />
        </div>
      ) : <EmptyState title="No users found" description="Create residents and guards to start operating GatePass." icon={Users} />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit user" : "Create user"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" {...form.register("fullName")} />{form.formState.errors.fullName ? <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" {...form.register("phone")} />{form.formState.errors.phone ? <p className="text-sm text-destructive">{form.formState.errors.phone.message}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" {...form.register("email")} />{form.formState.errors.email ? <p className="text-sm text-destructive">{form.formState.errors.email.message}</p> : null}</div>
              <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />{form.formState.errors.password ? <p className="text-sm text-destructive">{form.formState.errors.password.message}</p> : null}</div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={selectedRole} onValueChange={(value) => form.setValue("role", value as Role, { shouldValidate: true })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ADMIN">Admin</SelectItem><SelectItem value="RESIDENT">Resident</SelectItem><SelectItem value="GUARD">Guard</SelectItem></SelectContent>
                </Select>
              </div>
              {selectedRole === "RESIDENT" ? (
                <div className="space-y-2">
                  <Label>House</Label>
                  <Select value={form.watch("houseId") || ""} onValueChange={(value) => form.setValue("houseId", value, { shouldValidate: true })}>
                    <SelectTrigger><SelectValue placeholder="Select house" /></SelectTrigger>
                    <SelectContent>{(houses.data?.items ?? []).map((house) => <SelectItem key={house.id} value={house.id}>{house.houseNumber}, {house.streetName}</SelectItem>)}</SelectContent>
                  </Select>
                  {form.formState.errors.houseId ? <p className="text-sm text-destructive">{form.formState.errors.houseId.message}</p> : null}
                </div>
              ) : null}
            </div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Saving..." : "Save user"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
