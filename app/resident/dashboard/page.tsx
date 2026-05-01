"use client";

import Link from "next/link";
import { ClipboardList, KeyRound, Plus } from "lucide-react";
import { AccessLogTable } from "@/components/tables/access-log-table";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingCards, LoadingTable } from "@/components/shared/loading-state";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { dashboardApi } from "@/lib/api/endpoints";
import { useAsyncData } from "@/hooks/use-async-data";

export default function ResidentDashboardPage() {
  const { data, loading, error } = useAsyncData(() => dashboardApi.resident(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resident Dashboard"
        description="Your active invites and recent visitor movement."
        actions={<Button asChild><Link href="/resident/invites"><Plus className="h-4 w-4" /> Create invite</Link></Button>}
      />
      {loading ? (
        <>
          <LoadingCards count={2} />
          <LoadingTable />
        </>
      ) : error ? (
        <ErrorState message={error} />
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard title="Active invites" value={data.activeInvites} icon={KeyRound} />
            <MetricCard title="Recent logs" value={data.recentVisitorLogs.length} icon={ClipboardList} />
          </div>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Recent visitor logs</h2>
            <AccessLogTable logs={data.recentVisitorLogs} />
          </section>
        </>
      ) : null}
    </div>
  );
}
