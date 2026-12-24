import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { LogProps } from "../components/Log";

export interface PartyTabItem {
  id: string;
  person: string;
  title: string;
  amount: number;
  date: number;
  paid: boolean;
}

const PEOPLE_KEY = "partyPeople";
const TABS_KEY = "partyTabs";

function readStorage<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getPartyPeople(): string[] {
  const parsed = readStorage<unknown>(PEOPLE_KEY, []);
  return Array.isArray(parsed)
    ? parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
}

export function addPartyPerson(name: string): string[] {
  const trimmed = name.trim();
  if (!trimmed) return getPartyPeople();
  const current = getPartyPeople();
  if (current.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
    return current;
  }
  const updated = [...current, trimmed];
  localStorage.setItem(PEOPLE_KEY, JSON.stringify(updated));
  return updated;
}

export function addPartyTabItem(
  person: string,
  title: string,
  amount: number,
  date: number = Date.now()
): PartyTabItem {
  const trimmedPerson = person.trim();
  addPartyPerson(trimmedPerson);

  const current = readStorage<PartyTabItem[]>(TABS_KEY, []);
  const newItem: PartyTabItem = {
    id: `${date}-${Math.random().toString(36).slice(2, 8)}`,
    person: trimmedPerson,
    title: title.trim(),
    amount,
    date,
    paid: false,
  };
  const updated = [newItem, ...current];
  localStorage.setItem(TABS_KEY, JSON.stringify(updated));
  return newItem;
}

export function usePartyTabs() {
  const [people, setPeople] = useState<string[]>([]);
  const [items, setItems] = useState<PartyTabItem[]>([]);

  const reload = () => {
    setPeople(getPartyPeople());
    const stored = readStorage<PartyTabItem[]>(TABS_KEY, []);
    setItems(Array.isArray(stored) ? stored : []);
  };

  useEffect(() => {
    reload();
  }, []);

  const togglePaid = (id: string, account: string = "cash") => {
    const target = items.find((item) => item.id === id);
    if (!target) return;

    const nowPaid = !target.paid;
    const updated = items.map((item) =>
      item.id === id ? { ...item, paid: nowPaid } : item
    );
    localStorage.setItem(TABS_KEY, JSON.stringify(updated));
    setItems(updated);

    const DEFAULT_TOTALS: LogProps[] = [
      { type: "loot", amount: 0, title: "Loot in Hand", icon: "hand-coin" },
      { type: "save", amount: 0, title: "Vault", icon: "piggy" },
      { type: "spend", amount: 0, title: "Damage Done", icon: "fire" },
    ];

    const storedTotals = readStorage<LogProps[]>("totals", DEFAULT_TOTALS);
    const totals: LogProps[] =
      Array.isArray(storedTotals) && storedTotals.length === 3
        ? storedTotals.map((t, i) => ({
            ...DEFAULT_TOTALS[i],
            ...t,
            amount: parseFloat(String(t.amount)) || 0,
          }))
        : DEFAULT_TOTALS.map((t) => ({ ...t }));

    if (nowPaid) {
      totals[0].amount += target.amount;
      localStorage.setItem("totals", JSON.stringify(totals));

      const logs = readStorage<LogProps[]>("tradeLogs", []);
      const newLog: LogProps = {
        title: `${target.person}: ${target.title} (Paid)`,
        amount: target.amount,
        date: Date.now(),
        type: "loot",
        account: account || "cash",
      };
      localStorage.setItem(
        "tradeLogs",
        JSON.stringify([newLog, ...(Array.isArray(logs) ? logs : [])])
      );
      toast.success(`Added ₱${target.amount} to Loot in Hand!`);
    } else {
      totals[0].amount = Math.max(0, totals[0].amount - target.amount);
      localStorage.setItem("totals", JSON.stringify(totals));
      toast.info(`Marked unpaid — deducted ₱${target.amount} from Loot in Hand`);
    }
  };

  const removeItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    localStorage.setItem(TABS_KEY, JSON.stringify(updated));
    setItems(updated);
  };

  const addPerson = (name: string) => {
    const updated = addPartyPerson(name);
    setPeople(updated);
  };

  const addItem = (
    person: string,
    title: string,
    amount: number,
    date: number = Date.now()
  ) => {
    const newItem = addPartyTabItem(person, title, amount, date);
    setPeople(getPartyPeople());
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  };

  return { people, items, togglePaid, removeItem, addPerson, addItem, reload };
}
