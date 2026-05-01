import { Badge } from "@/components/ui/badge";
import type { AccessLogStatus, InviteStatus, Role } from "@/types/api";

type Status = AccessLogStatus | InviteStatus | Role | "ACTIVE_USER" | "INACTIVE_USER";

const variants: Record<Status, React.ComponentProps<typeof Badge>["variant"]> = {
  ADMIN: "default",
  RESIDENT: "secondary",
  GUARD: "outline",
  ACTIVE: "success",
  USED: "secondary",
  CANCELLED: "destructive",
  EXPIRED: "warning",
  CHECKED_IN: "success",
  CHECKED_OUT: "secondary",
  ACTIVE_USER: "success",
  INACTIVE_USER: "destructive",
};

export function StatusBadge({ status }: { status: Status }) {
  const label = status.replace("_USER", "").replaceAll("_", " ");
  return <Badge variant={variants[status]}>{label}</Badge>;
}
