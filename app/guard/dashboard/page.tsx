"use client";

import Link from "next/link";
import { KeyRound, LogIn, LogOut } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingCards } from "@/components/shared/loading-state";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dashboardApi } from "@/lib/api/endpoints";
import { formatDateTime, formatHouse } from "@/lib/utils";
import { useAsyncData } from "@/hooks/use-async-data";

export default function GuardDashboardPage() {
  const { data, loading, error } = useAsyncData(() => dashboardApi.guard(), []);

  return (
    <div className="space-y-6">
      <PageHeader title="Guard Dashboard" description="Fast gate operations for the current shift." />
      <div className="grid gap-4 md:grid-cols-2">
        <Button asChild size="lg" className="h-20 text-lg"><Link href="/guard/verify"><KeyRound className="h-6 w-6" /> Verify OTP</Link></Button>
        <Button asChild size="lg" variant="outline" className="h-20 text-lg"><Link href="/guard/check-out"><LogOut className="h-6 w-6" /> Check Out Visitor</Link></Button>
      </div>
      {loading ? <LoadingCards count={2} /> : error ? <ErrorState message={error} /> : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard title="Entries today" value={data.entriesToday} icon={LogIn} />
            <MetricCard title="Currently checked in" value={data.currentlyCheckedInVisitors.length} icon={KeyRound} />
          </div>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Visitors currently inside</h2>
            {data.currentlyCheckedInVisitors.length === 0 ? <EmptyState title="No active check-ins" description="Checked-in visitors handled by you will appear here." /> : (
              <div className="grid gap-3">
                {data.currentlyCheckedInVisitors.map((log) => (
                  <Card key={log.id} className="shadow-none">
                    <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-lg font-semibold">{log.visitorName}</div>
                        <div className="text-sm text-muted-foreground">{log.visitorPhone} - {formatHouse(log.house)} - {formatDateTime(log.entryTime)}</div>
                      </div>
                      <StatusBadge status={log.status} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
