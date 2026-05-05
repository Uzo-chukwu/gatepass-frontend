"use client";

import { DoorOpen, RefreshCw } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGuardGate } from "@/hooks/use-guard-gate";
import { cn } from "@/lib/utils";

export function GuardGateStatus() {
  const { selectedGate, loading } = useGuardGate();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex min-w-0 items-center gap-2 rounded-lg border bg-card px-3 py-2">
        <div className="hidden h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary sm:flex">
          <DoorOpen className="h-4 w-4" />
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-xs font-medium uppercase text-muted-foreground">Current Gate</div>
          <div className="truncate text-sm font-bold">{selectedGate?.gateName ?? (loading ? "Loading..." : "Not selected")}</div>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
          {selectedGate ? "Change Gate" : "Select Gate"}
        </Button>
      </div>
      <GuardGateDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function GuardGateNotice() {
  const { gates, selectedGate, loading, error } = useGuardGate();
  const [open, setOpen] = useState(false);

  if (loading || selectedGate) return null;

  if (error) {
    return <ErrorState message={error} />;
  }

  if (gates.length === 0) {
    return <EmptyState title="No active gates available. Ask an admin to create a gate." icon={DoorOpen} />;
  }

  return (
    <>
      <Card className="border-amber-300 bg-amber-50 text-amber-950 shadow-none dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-semibold">Select your current gate</div>
            <div className="text-sm opacity-80">Choose the gate you are operating before checking visitors in.</div>
          </div>
          <Button type="button" onClick={() => setOpen(true)}>
            Select Gate
          </Button>
        </CardContent>
      </Card>
      <GuardGateDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function GuardGateDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { gates, selectedGate, loading, error, selectGate, refreshGates } = useGuardGate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Select current gate</DialogTitle>
          <DialogDescription>Choose the physical gate you are operating from.</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : error ? (
          <div className="space-y-4">
            <ErrorState message={error} />
            <Button type="button" variant="outline" onClick={() => void refreshGates()}>
              <RefreshCw className="h-4 w-4" /> Retry
            </Button>
          </div>
        ) : gates.length === 0 ? (
          <EmptyState title="No active gates available. Ask an admin to create a gate." icon={DoorOpen} />
        ) : (
          <div className="grid gap-3">
            {gates.map((gate) => {
              const active = selectedGate?.gateId === gate.id;
              return (
                <Button
                  key={gate.id}
                  type="button"
                  variant={active ? "default" : "outline"}
                  className={cn("h-16 justify-start px-5 text-left text-lg", active && "ring-2 ring-ring")}
                  onClick={() => {
                    selectGate(gate);
                    onOpenChange(false);
                  }}
                >
                  <DoorOpen className="h-5 w-5" />
                  <span>{gate.name}</span>
                </Button>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
