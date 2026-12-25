import { useState, useEffect } from "react";
import { LogProps } from "../components/Log";
import { toast } from "react-toastify";

interface useTradeLogProps {
  limit: number | null;
}

export type LogType = "spend" | "loot" | "save";

const DEFAULT_TOTALS: LogProps[] = [
  {
    type: "loot",
    amount: 0,
    title: "Loot in Hand",
    icon: "hand-coin",
  },
  {
    type: "save",
    amount: 0,
    title: "Vault",
    icon: "piggy",
  },
  {
    type: "spend",
    amount: 0,
    title: "Damage Done",
    icon: "fire",
  },
];

function getStoredTotals(): LogProps[] {
  const raw = localStorage.getItem("totals");
  if (!raw) return DEFAULT_TOTALS.map((item) => ({ ...item }));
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
    // Fallback to defaults if corrupted
  }
  return DEFAULT_TOTALS.map((item) => ({ ...item }));
}

function getStoredLogs(): LogProps[] {
  const raw = localStorage.getItem("tradeLogs");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Custom hook to manage trade logs
function useTradeLogs({ limit = null }: useTradeLogProps) {
  const [tradeLogs, setTradeLogs] = useState<LogProps[]>([]);
  const [totals, setTotals] = useState<LogProps[]>([]);
  const [years, setYears] = useState<number[]>([]);

  const saveTotals = (updatedTotals: LogProps[]) => {
    localStorage.setItem("totals", JSON.stringify(updatedTotals));
    setTotals(updatedTotals);
  };

  const calculateTotals = (newLog: LogProps | null) => {
    const storedTotals = getStoredTotals();

    if (newLog) {
      const logAmount = parseFloat(String(newLog.amount)) || 0;
      switch (newLog.type) {
        case "loot":
          storedTotals[0].amount += logAmount;
          break;
        case "save":
          if (storedTotals[0].amount < logAmount) break;
          storedTotals[0].amount -= logAmount;
          storedTotals[1].amount += logAmount;
          break;
        case "spend":
          if (storedTotals[0].amount < logAmount) break;
          storedTotals[0].amount -= logAmount;
          storedTotals[2].amount += logAmount;
          break;
      }
    }

    saveTotals(storedTotals);
  };

  const getUniqueYearsFromLogs = (logs: LogProps[]) => {
    const uniqueYears = Array.from(
      new Set(logs.map((log: LogProps) => new Date(log.date!).getFullYear()))
    ).sort((a, b) => b - a);

    setYears(uniqueYears);
  };

  const persistAndSetLogs = (newLog: LogProps) => {
    const storedTradeLogs = getStoredLogs();
    const allLogs = [newLog, ...storedTradeLogs].sort(
      (a: LogProps, b: LogProps) =>
        new Date(b.date!).getTime() - new Date(a.date!).getTime()
    );
    localStorage.setItem("tradeLogs", JSON.stringify(allLogs));
    getUniqueYearsFromLogs(allLogs);
    setTradeLogs(limit ? allLogs.slice(0, limit) : allLogs);
  };

  // Function to add a new trade log
  const addTradeLog = (
    title: string,
    date: number,
    amount: number,
    type: LogType,
    account: string = "cash"
  ): boolean => {
    if (!title.trim()) {
      toast.error("Please enter a title");
      return false;
    }

    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return false;
    }

    const isCreditCardSpend =
      type === "spend" && account.startsWith("cc:");

    if (isCreditCardSpend) {
      const cardId = account.slice(3);
      try {
        const rawCards = localStorage.getItem("creditCards");
        const cards = rawCards ? JSON.parse(rawCards) : [];
        const cardIndex = Array.isArray(cards)
          ? cards.findIndex((c: { id?: string }) => c.id === cardId)
          : -1;
        if (cardIndex === -1) {
          toast.error("Selected credit card not found");
          return false;
        }
        const card = cards[cardIndex];
        const nextBalance = (parseFloat(String(card.balance)) || 0) + amount;
        if (nextBalance > (parseFloat(String(card.creditLimit)) || 0)) {
          toast.error("Charge exceeds available credit limit");
          return false;
        }
        cards[cardIndex] = { ...card, balance: nextBalance };
        localStorage.setItem("creditCards", JSON.stringify(cards));
      } catch {
        toast.error("Unable to update credit card balance");
        return false;
      }

      const newLog: LogProps = {
        title: title.trim(),
        date,
        amount,
        type,
        account,
      };
      persistAndSetLogs(newLog);
      const updatedTotals = getStoredTotals();
      updatedTotals[2].amount += amount;
      saveTotals(updatedTotals);
      toast.success("Nice one!");
      return true;
    }

    const storedTotals = getStoredTotals();
    const currentLoot = storedTotals[0].amount;

    // Allow 'spend' and 'save' only if loot >= amount and loot > 0
    if (
      (type === "spend" || type === "save") &&
      (currentLoot < amount || currentLoot === 0)
    ) {
      toast.error("Insufficient Loot");
      return false;
    }

    const newLog: LogProps = {
      title: title.trim(),
      date,
      amount,
      type,
      account: account || "cash",
    };
    persistAndSetLogs(newLog);
    calculateTotals(newLog);
    toast.success("Nice one!");
    return true;
  };

  const withdrawFromVault = (amount: number, note?: string): boolean => {
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return false;
    }

    const storedTotals = getStoredTotals();
    const currentVault = storedTotals[1].amount;

    if (currentVault <= 0 || amount > currentVault) {
      toast.error("Insufficient Vault balance");
      return false;
    }

    storedTotals[1].amount -= amount;
    storedTotals[0].amount += amount;
    saveTotals(storedTotals);

    const newLog: LogProps = {
      title: note?.trim() || "Vault Withdrawal",
      date: Date.now(),
      amount,
      type: "loot",
    };
    persistAndSetLogs(newLog);
    toast.success("Moved from Vault to Loot in Hand!");
    return true;
  };

  const setVaultBalance = (newBalance: number): boolean => {
    if (Number.isNaN(newBalance) || newBalance < 0) {
      toast.error("Please enter a valid balance (0 or greater)");
      return false;
    }

    const storedTotals = getStoredTotals();
    storedTotals[1].amount = newBalance;
    saveTotals(storedTotals);
    toast.success("Vault balance updated!");
    return true;
  };

  useEffect(() => {
    const storedLogs = getStoredLogs();
    calculateTotals(null);

    const sortedLogs = [...storedLogs].sort(
      (a: LogProps, b: LogProps) =>
        new Date(b.date!).getTime() - new Date(a.date!).getTime()
    );

    const limitedLogs = limit ? sortedLogs.slice(0, limit) : sortedLogs;
    getUniqueYearsFromLogs(sortedLogs);
    setTradeLogs(limitedLogs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  return {
    years,
    totals,
    tradeLogs,
    addTradeLog,
    withdrawFromVault,
    setVaultBalance,
  };
}

export default useTradeLogs;
