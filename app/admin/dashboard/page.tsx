"use client";

import { ClipboardList, DoorOpen, Home, LogIn, Users } from "lucide-react";
import { AccessLogTable } from "@/components/tables/access-log-table";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingCards, LoadingTable } from "@/components/shared/loading-state";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { dashboardApi } from "@/lib/api/endpoints";
import { useAsyncData } from "@/hooks/use-async-data";

export default function AdminDashboardPage() {
  const { data, loading, error } = useAsyncData(() => dashboardApi.admin(), []);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Estate-wide security snapshot and recent movement." />
      {loading ? (
        <>
          <LoadingCards count={5} />
          <LoadingTable />
        </>
      ) : error ? (
        <ErrorState message={error} />
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard title="Residents" value={data.totalResidents} icon={Users} />
            <MetricCard title="Guards" value={data.totalGuards} icon={DoorOpen} />
            <MetricCard title="Houses" value={data.totalHouses} icon={Home} />
            <MetricCard title="Visitors today" value={data.visitorsToday} icon={ClipboardList} />
            <MetricCard title="Checked in" value={data.currentlyCheckedInVisitors} icon={LogIn} hint="Currently inside" />
          </div>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Recent logs</h2>
            <AccessLogTable logs={data.recentLogs} />
          </section>
        </>
      ) : null}
    </div>
  );
}
