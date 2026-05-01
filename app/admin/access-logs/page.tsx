"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { AccessLogTable } from "@/components/tables/access-log-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingTable } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { accessLogsApi, housesApi } from "@/lib/api/endpoints";
import { useAsyncData } from "@/hooks/use-async-data";
import type { AccessLogStatus } from "@/types/api";

const all = "ALL";

export default function AdminAccessLogsPage() {
  const [page, setPage] = useState(1);
  const [visitorName, setVisitorName] = useState("");
  const [houseId, setHouseId] = useState("");
  const [status, setStatus] = useState<AccessLogStatus | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const logs = useAsyncData(
    () =>
      accessLogsApi.list({
        page,
        limit: 20,
        visitorName,
        houseId,
        status: status || undefined,
        dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
        dateTo: dateTo ? new Date(dateTo).toISOString() : undefined,
      }),
    [page, visitorName, houseId, status, dateFrom, dateTo],
  );
  const houses = useAsyncData(() => housesApi.list({ page: 1, limit: 100 }), []);

  return (
    <div className="space-y-6">
      <PageHeader title="Access Logs" description="Filter and inspect visitor entries and exits." />
      <Card className="shadow-none">
        <CardContent className="grid gap-4 p-4 md:grid-cols-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="visitorName">Visitor name</Label>
            <Input id="visitorName" value={visitorName} onChange={(event) => { setPage(1); setVisitorName(event.target.value); }} />
          </div>
          <div className="space-y-2">
            <Label>House</Label>
            <Select value={houseId || all} onValueChange={(value) => { setPage(1); setHouseId(value === all ? "" : value); }}>
              <SelectTrigger><SelectValue placeholder="All houses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={all}>All houses</SelectItem>
                {(houses.data?.items ?? []).map((house) => <SelectItem key={house.id} value={house.id}>{house.houseNumber}, {house.streetName}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status || all} onValueChange={(value) => { setPage(1); setStatus(value === all ? "" : value as AccessLogStatus); }}>
              <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={all}>All statuses</SelectItem>
                <SelectItem value="CHECKED_IN">Checked in</SelectItem>
                <SelectItem value="CHECKED_OUT">Checked out</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateFrom">From</Label>
            <Input id="dateFrom" type="datetime-local" value={dateFrom} onChange={(event) => { setPage(1); setDateFrom(event.target.value); }} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dateTo">To</Label>
            <Input id="dateTo" type="datetime-local" value={dateTo} onChange={(event) => { setPage(1); setDateTo(event.target.value); }} />
          </div>
          <div className="md:col-span-6">
            <Button type="button" variant="outline" onClick={() => logs.reload()}>
              <Search className="h-4 w-4" /> Refresh
            </Button>
          </div>
        </CardContent>
      </Card>
      {logs.loading ? <LoadingTable /> : logs.error ? <ErrorState message={logs.error} /> : logs.data ? (
        <>
          <AccessLogTable logs={logs.data.items} />
          <Pagination meta={logs.data.meta} onPageChange={setPage} />
        </>
      ) : null}
    </div>
  );
}
