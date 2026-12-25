import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export interface CreditCard {
  id: string;
  bank: string;
  cardName: string;
  lastFour?: string;
  creditLimit: number;
  balance: number;
  statementDay: number;
  dueDay: number;
  createdAt: number;
}

export const PH_BANKS = [
  "BDO",
  "BPI",
  "Metrobank",
  "UnionBank",
  "Security Bank",
  "RCBC",
  "China Bank",
  "EastWest Bank",
  "PNB",
  "Landbank",
  "PSBank",
  "AUB",
  "HSBC",
  "Maya",
  "GoTyme Bank",
];

const CARDS_KEY = "creditCards";

function getStoredCards(): CreditCard[] {
  const raw = localStorage.getItem(CARDS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export interface AddCardInput {
  bank: string;
  cardName: string;
  lastFour?: string;
  creditLimit: number;
  balance: number;
  statementDay: number;
  dueDay: number;
}

export function useCreditCards() {
  const [cards, setCards] = useState<CreditCard[]>([]);

  useEffect(() => {
    setCards(getStoredCards());
  }, []);

  const persist = (updated: CreditCard[]) => {
    localStorage.setItem(CARDS_KEY, JSON.stringify(updated));
    setCards(updated);
  };

  const addCard = (input: AddCardInput): boolean => {
    const bank = input.bank.trim();
    const cardName = input.cardName.trim();

    if (!bank) {
      toast.error("Please select or enter a bank");
      return false;
    }
    if (!cardName) {
      toast.error("Please enter a card name");
      return false;
    }
    if (Number.isNaN(input.creditLimit) || input.creditLimit <= 0) {
      toast.error("Please enter a credit limit greater than 0");
      return false;
    }
    if (Number.isNaN(input.balance) || input.balance < 0) {
      toast.error("Current balance cannot be negative");
      return false;
    }
    if (
      Number.isNaN(input.statementDay) ||
      input.statementDay < 1 ||
      input.statementDay > 31
    ) {
      toast.error("Statement day must be between 1 and 31");
      return false;
    }
    if (
      Number.isNaN(input.dueDay) ||
      input.dueDay < 1 ||
      input.dueDay > 31
    ) {
      toast.error("Due day must be between 1 and 31");
      return false;
    }

    const newCard: CreditCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      bank,
      cardName,
      lastFour: input.lastFour?.replace(/\D/g, "").slice(-4) || undefined,
      creditLimit: input.creditLimit,
      balance: input.balance,
      statementDay: input.statementDay,
      dueDay: input.dueDay,
      createdAt: Date.now(),
    };

    persist([newCard, ...cards]);
    toast.success(`Added ${bank} ${cardName}`);
    return true;
  };

  const recordCharge = (id: string, amount: number): boolean => {
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter an amount greater than 0");
      return false;
    }
    const target = cards.find((c) => c.id === id);
    if (!target) return false;

    const newBalance = target.balance + amount;
    if (newBalance > target.creditLimit) {
      toast.error("Charge exceeds available credit limit");
      return false;
    }

    persist(
      cards.map((c) => (c.id === id ? { ...c, balance: newBalance } : c))
    );
    toast.success(`Charged ₱${amount} to ${target.bank} ${target.cardName}`);
    return true;
  };

  const recordPayment = (id: string, amount: number): boolean => {
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter an amount greater than 0");
      return false;
    }
    const target = cards.find((c) => c.id === id);
    if (!target) return false;

    const newBalance = Math.max(0, target.balance - amount);
    persist(
      cards.map((c) => (c.id === id ? { ...c, balance: newBalance } : c))
    );
    toast.success(`Paid ₱${amount} to ${target.bank} ${target.cardName}`);
    return true;
  };

  const deleteCard = (id: string) => {
    persist(cards.filter((c) => c.id !== id));
    toast.info("Credit card removed");
  };

  return { cards, addCard, recordCharge, recordPayment, deleteCard };
}
