"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { gatesApi } from "@/lib/api/endpoints";
import { getErrorMessage } from "@/lib/api/client";
import type { Gate } from "@/types/api";

const SELECTED_GATE_KEY = "gatepass.guard.selectedGate";

export type SelectedGuardGate = {
  gateId: string;
  gateName: string;
};

type GuardGateContextValue = {
  gates: Gate[];
  selectedGate: SelectedGuardGate | null;
  loading: boolean;
  error: string | null;
  selectGate: (gate: Gate) => void;
  refreshGates: () => Promise<void>;
};

const GuardGateContext = createContext<GuardGateContextValue | null>(null);

function readStoredGate() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SELECTED_GATE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SelectedGuardGate;
  } catch {
    window.localStorage.removeItem(SELECTED_GATE_KEY);
    return null;
  }
}

function writeStoredGate(gate: SelectedGuardGate | null) {
  if (typeof window === "undefined") return;
  if (!gate) {
    window.localStorage.removeItem(SELECTED_GATE_KEY);
    return;
  }
  window.localStorage.setItem(SELECTED_GATE_KEY, JSON.stringify(gate));
}

function gateErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 403) {
    return "You do not have permission to view gates. Contact admin.";
  }
  return getErrorMessage(error);
}

export function GuardGateProvider({ children }: { children: React.ReactNode }) {
  const [gates, setGates] = useState<Gate[]>([]);
  const [selectedGate, setSelectedGate] = useState<SelectedGuardGate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectGate = useCallback((gate: Gate) => {
    const next = { gateId: gate.id, gateName: gate.name };
    setSelectedGate(next);
    writeStoredGate(next);
  }, []);

  const refreshGates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await gatesApi.list({ page: 1, limit: 100, isActive: true });
      const activeGates = response.items;
      setGates(activeGates);

      const stored = readStoredGate();
      if (!stored) {
        if (activeGates.length === 1) {
          selectGate(activeGates[0]);
        }
        return;
      }

      const matchingGate = activeGates.find((gate) => gate.id === stored.gateId);
      if (matchingGate) {
        const next = { gateId: matchingGate.id, gateName: matchingGate.name };
        setSelectedGate(next);
        writeStoredGate(next);
      } else {
        setSelectedGate(null);
        writeStoredGate(null);
      }
    } catch (err) {
      setGates([]);
      setError(gateErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectGate]);

  useEffect(() => {
    setSelectedGate(readStoredGate());
    void refreshGates();
  }, [refreshGates]);

  const value = useMemo(
    () => ({ gates, selectedGate, loading, error, selectGate, refreshGates }),
    [error, gates, loading, refreshGates, selectGate, selectedGate],
  );

  return <GuardGateContext.Provider value={value}>{children}</GuardGateContext.Provider>;
}

export function useGuardGate() {
  const value = useContext(GuardGateContext);
  if (!value) {
    throw new Error("useGuardGate must be used within GuardGateProvider");
  }
  return value;
}
