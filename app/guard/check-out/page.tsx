"use client";

import { LogOut, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingTable } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api/client";
import { dashboardApi, gateApi } from "@/lib/api/endpoints";
import { formatDateTime, formatHouse } from "@/lib/utils";
import { useAsyncData } from "@/hooks/use-async-data";
import type { AccessLog } from "@/types/api";

export default function GuardCheckOutPage() {
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const dashboard = useAsyncData(() => dashboardApi.guard(), []);
  const filtered = useMemo(() => {
    const logs = dashboard.data?.currentlyCheckedInVisitors ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return logs;
    return logs.filter((log) => `${log.visitorName} ${log.visitorPhone}`.toLowerCase().includes(needle));
  }, [dashboard.data?.currentlyCheckedInVisitors, query]);

  async function checkOut(log: AccessLog) {
    setBusyId(log.id);
    try {
      await gateApi.checkOut(log.id);
      toast.success("Visitor checked out");
      await dashboard.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Check Out Visitor" description="Search active check-ins handled by you and check visitors out." />
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input className="h-12 pl-10 text-base" placeholder="Search visitor name or phone" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {dashboard.loading ? <LoadingTable /> : dashboard.error ? <ErrorState message={dashboard.error} /> : filtered.length === 0 ? <EmptyState title="No checked-in visitors found" description="Only visitors checked in by your guard account can be checked out here." icon={LogOut} /> : (
        <div className="grid gap-4">
          {filtered.map((log) => (
            <Card key={log.id}>
              <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold">{log.visitorName}</h2>
                    <StatusBadge status={log.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{log.visitorPhone} - {log.purpose}</p>
                  <p className="text-sm text-muted-foreground">{formatHouse(log.house)} - {log.gate.name} - In since {formatDateTime(log.entryTime)}</p>
                </div>
                <ConfirmDialog title="Check out visitor?" description={`Confirm ${log.visitorName} has left the estate.`} onConfirm={() => checkOut(log)} busy={busyId === log.id}>
                  <Button size="lg" variant="destructive" disabled={busyId === log.id}>
                    <LogOut className="h-5 w-5" /> Check Out
                  </Button>
                </ConfirmDialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
