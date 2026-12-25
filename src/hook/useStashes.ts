import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { LogProps } from "../components/Log";

export interface StashGoal {
  id: string;
  name: string;
  icon: string;
  target: number;
  saved: number;
  createdAt: number;
}

export type FundSource = "loot" | "vault";

const STASHES_KEY = "stashes";
const TOTALS_KEY = "totals";
const LOGS_KEY = "tradeLogs";

const DEFAULT_TOTALS: LogProps[] = [
  { type: "loot", amount: 0, title: "Loot in Hand", icon: "hand-coin" },
  { type: "save", amount: 0, title: "Vault", icon: "piggy" },
  { type: "spend", amount: 0, title: "Damage Done", icon: "fire" },
];

function getStoredTotals(): LogProps[] {
  const raw = localStorage.getItem(TOTALS_KEY);
  if (!raw) return DEFAULT_TOTALS.map((t) => ({ ...t }));
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 3) {
      return parsed.map((item, idx) => ({
        ...DEFAULT_TOTALS[idx],
        ...item,
        amount: parseFloat(String(item.amount)) || 0,
      }));
    }
  } catch {
    // Fallback
  }
  return DEFAULT_TOTALS.map((t) => ({ ...t }));
}

function getStoredStashes(): StashGoal[] {
  const raw = localStorage.getItem(STASHES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getStashesSummary(): { count: number; totalStashed: number } {
  const stashes = getStoredStashes();
  const totalStashed = stashes.reduce(
    (sum, s) => sum + (parseFloat(String(s.saved)) || 0),
    0
  );
  return { count: stashes.length, totalStashed };
}

export function useStashes() {
  const [stashes, setStashes] = useState<StashGoal[]>([]);
  const [balances, setBalances] = useState({ loot: 0, vault: 0 });

  const syncBalances = () => {
    const totals = getStoredTotals();
    setBalances({
      loot: totals[0]?.amount ?? 0,
      vault: totals[1]?.amount ?? 0,
    });
  };

  useEffect(() => {
    setStashes(getStoredStashes());
    syncBalances();
  }, []);

  const persistStashes = (updated: StashGoal[]) => {
    localStorage.setItem(STASHES_KEY, JSON.stringify(updated));
    setStashes(updated);
  };

  const createStash = (name: string, target: number, icon: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Please enter a goal name");
      return false;
    }
    if (Number.isNaN(target) || target <= 0) {
      toast.error("Please enter a valid target amount greater than 0");
      return false;
    }

    const newStash: StashGoal = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmed,
      icon,
      target,
      saved: 0,
      createdAt: Date.now(),
    };
    persistStashes([newStash, ...stashes]);
    toast.success(`Goal "${trimmed}" created!`);
    return true;
  };

  const fundStash = (
    id: string,
    amount: number,
    source: FundSource
  ): boolean => {
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return false;
    }

    const totals = getStoredTotals();
    const sourceIndex = source === "loot" ? 0 : 1;
    const sourceLabel = source === "loot" ? "Loot in Hand" : "Vault";

    if (totals[sourceIndex].amount < amount) {
      toast.error(`Insufficient ${sourceLabel}`);
      return false;
    }

    const targetStash = stashes.find((s) => s.id === id);
    if (!targetStash) return false;

    totals[sourceIndex].amount -= amount;
    localStorage.setItem(TOTALS_KEY, JSON.stringify(totals));
    syncBalances();

    const wasComplete = targetStash.saved >= targetStash.target;
    const nextSaved = targetStash.saved + amount;
    const isNowComplete = nextSaved >= targetStash.target;

    const updatedStashes = stashes.map((s) =>
      s.id === id ? { ...s, saved: nextSaved } : s
    );
    persistStashes(updatedStashes);

    // Log the transfer in tradeLogs
    try {
      const rawLogs = localStorage.getItem(LOGS_KEY);
      const logs: LogProps[] = rawLogs ? JSON.parse(rawLogs) : [];
      const newLog: LogProps = {
        title: `Stash: ${targetStash.name}`,
        amount,
        date: Date.now(),
        type: "save",
      };
      localStorage.setItem(
        LOGS_KEY,
        JSON.stringify([newLog, ...(Array.isArray(logs) ? logs : [])])
      );
    } catch {
      // Ignore log write failure
    }

    if (!wasComplete && isNowComplete) {
      toast.success(`Goal "${targetStash.name}" complete! 🎉`);
    } else {
      toast.success(`Moved ₱${amount} to ${targetStash.name}!`);
    }
    return true;
  };

  const deleteStash = (id: string) => {
    const updated = stashes.filter((s) => s.id !== id);
    persistStashes(updated);
    toast.info("Goal removed");
  };

  return { stashes, balances, createStash, fundStash, deleteStash };
}
