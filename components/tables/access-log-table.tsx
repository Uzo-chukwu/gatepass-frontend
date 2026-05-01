import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatHouse } from "@/lib/utils";
import type { AccessLog } from "@/types/api";

export function AccessLogTable({ logs }: { logs: AccessLog[] }) {
  if (logs.length === 0) {
    return <EmptyState title="No access logs yet" description="Visitor movements will appear here once guards check people in." />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Visitor</TableHead>
            <TableHead>Resident</TableHead>
            <TableHead>House</TableHead>
            <TableHead>Guard</TableHead>
            <TableHead>Gate</TableHead>
            <TableHead>Entry</TableHead>
            <TableHead>Exit</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id} className={log.status === "CHECKED_IN" ? "bg-emerald-500/5" : undefined}>
              <TableCell>
                <div className="font-medium">{log.visitorName}</div>
                <div className="text-xs text-muted-foreground">{log.visitorPhone}</div>
              </TableCell>
              <TableCell>{log.resident.fullName}</TableCell>
              <TableCell>{formatHouse(log.house)}</TableCell>
              <TableCell>{log.guard.fullName}</TableCell>
              <TableCell>{log.gate.name}</TableCell>
              <TableCell>{formatDateTime(log.entryTime)}</TableCell>
              <TableCell>{formatDateTime(log.exitTime)}</TableCell>
              <TableCell><StatusBadge status={log.status} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
