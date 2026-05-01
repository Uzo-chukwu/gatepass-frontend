"use client";

import { Button } from "@/components/ui/button";
import type { Meta } from "@/types/api";

export function Pagination({ meta, onPageChange }: { meta: Meta; onPageChange: (page: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit));
  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span>
        Page {meta.page} of {totalPages} - {meta.total} records
      </span>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>
          Previous
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={meta.page >= totalPages} onClick={() => onPageChange(meta.page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
