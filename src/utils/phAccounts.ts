import { LogProps } from "../components/Log";

export type AccountCategory = "Cash" | "E-Wallet" | "Digital Bank" | "Bank";

export interface PHAccount {
  id: string;
  name: string;
  category: AccountCategory;
}

export const PH_ACCOUNTS: PHAccount[] = [
  // Cash (default starting point)
  { id: "cash", name: "Cash", category: "Cash" },

  // E-Wallets
  { id: "gcash", name: "GCash", category: "E-Wallet" },
  { id: "maya", name: "Maya", category: "E-Wallet" },
  { id: "grabpay", name: "GrabPay", category: "E-Wallet" },
  { id: "shopeepay", name: "ShopeePay", category: "E-Wallet" },
  { id: "coinsph", name: "Coins.ph", category: "E-Wallet" },
  { id: "palawanpay", name: "PalawanPay", category: "E-Wallet" },

  // Digital Banks
  { id: "gotyme", name: "GoTyme Bank", category: "Digital Bank" },
  { id: "seabank", name: "SeaBank", category: "Digital Bank" },
  { id: "tonik", name: "Tonik", category: "Digital Bank" },
  { id: "cimb", name: "CIMB Bank", category: "Digital Bank" },
  { id: "unobank", name: "UnoBank", category: "Digital Bank" },
  { id: "ownbank", name: "OwnBank", category: "Digital Bank" },
  { id: "diskartech", name: "DiskarTech", category: "Digital Bank" },
  { id: "netbank", name: "Netbank", category: "Digital Bank" },

  // Traditional Banks
  { id: "bdo", name: "BDO", category: "Bank" },
  { id: "bpi", name: "BPI", category: "Bank" },
  { id: "metrobank", name: "Metrobank", category: "Bank" },
  { id: "unionbank", name: "UnionBank", category: "Bank" },
  { id: "landbank", name: "Landbank", category: "Bank" },
  { id: "pnb", name: "PNB", category: "Bank" },
  { id: "securitybank", name: "Security Bank", category: "Bank" },
  { id: "rcbc", name: "RCBC", category: "Bank" },
  { id: "chinabank", name: "China Bank", category: "Bank" },
  { id: "eastwest", name: "EastWest Bank", category: "Bank" },
  { id: "psbank", name: "PSBank", category: "Bank" },
  { id: "aub", name: "AUB", category: "Bank" },
  { id: "dbp", name: "DBP", category: "Bank" },
];

const USER_ACCOUNTS_KEY = "userAccounts";

function getCreditCardMeta(
  id: string
): { name: string; category: AccountCategory } | null {
  if (!id.startsWith("cc:")) return null;
  const cardId = id.slice(3);
  try {
    const raw = localStorage.getItem("creditCards");
    const cards = raw ? JSON.parse(raw) : [];
    if (Array.isArray(cards)) {
      const card = cards.find((c: { id?: string }) => c.id === cardId);
      if (card) {
        const suffix = card.lastFour ? ` •••• ${card.lastFour}` : "";
        return {
          name: `${card.bank} ${card.cardName}${suffix}`,
          category: "Bank",
        };
      }
    }
  } catch {
    // Fallback below
  }
  return { name: "Credit Card", category: "Bank" };
}

export function getAccountName(id?: string): string {
  if (!id) return "Cash";
  const ccMeta = getCreditCardMeta(id);
  if (ccMeta) return ccMeta.name;
  const found = PH_ACCOUNTS.find((a) => a.id === id);
  return found ? found.name : id;
}

export function getUserAccountIds(): string[] {
  const raw = localStorage.getItem(USER_ACCOUNTS_KEY);
  if (!raw) return ["cash"];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = parsed.filter((id): id is string => typeof id === "string");
      return valid.includes("cash") ? valid : ["cash", ...valid];
    }
  } catch {
    // Fallback
  }
  return ["cash"];
}

export function addUserAccount(accountId: string): string[] {
  const current = getUserAccountIds();
  if (current.includes(accountId)) return current;
  const updated = [...current, accountId];
  localStorage.setItem(USER_ACCOUNTS_KEY, JSON.stringify(updated));
  return updated;
}

export function getUserAccounts(): PHAccount[] {
  const ids = getUserAccountIds();
  return ids
    .map((id) => PH_ACCOUNTS.find((a) => a.id === id))
    .filter((a): a is PHAccount => Boolean(a));
}

export interface AccountBreakdownItem {
  id: string;
  name: string;
  category: AccountCategory;
  amount: number;
}

/**
 * Computes per-account breakdown for a card category ("loot" | "save" | "spend")
 * from the stored tradeLogs.
 * - loot (Loot in Hand): +loot, -save, -spend for each account
 * - save (Vault): +save for each account
 * - spend (Damage Done): +spend for each account
 */
export function computeAccountBreakdown(
  category: "loot" | "save" | "spend"
): AccountBreakdownItem[] {
  const userAccounts = getUserAccounts();
  const map = new Map<string, number>();

  for (const acc of userAccounts) {
    map.set(acc.id, 0);
  }

  let logs: LogProps[] = [];
  try {
    const raw = localStorage.getItem("tradeLogs");
    const parsed = raw ? JSON.parse(raw) : [];
    logs = Array.isArray(parsed) ? parsed : [];
  } catch {
    logs = [];
  }

  for (const log of logs) {
    const accId = log.account || "cash";
    const amt = parseFloat(String(log.amount)) || 0;
    if (!map.has(accId)) {
      map.set(accId, 0);
    }

    if (category === "loot") {
      if (log.type === "loot") {
        map.set(accId, (map.get(accId) ?? 0) + amt);
      } else if (log.type === "save" || log.type === "spend") {
        map.set(accId, (map.get(accId) ?? 0) - amt);
      }
    } else if (category === "save" && log.type === "save") {
      map.set(accId, (map.get(accId) ?? 0) + amt);
    } else if (category === "spend" && log.type === "spend") {
      map.set(accId, (map.get(accId) ?? 0) + amt);
    }
  }

  return Array.from(map.entries()).map(([id, amount]) => {
    const ccMeta = getCreditCardMeta(id);
    if (ccMeta) {
      return {
        id,
        name: ccMeta.name,
        category: ccMeta.category,
        amount: category === "loot" ? amount : Math.max(0, amount),
      };
    }
    const meta = PH_ACCOUNTS.find((a) => a.id === id);
    return {
      id,
      name: meta?.name ?? id,
      category: meta?.category ?? "Bank",
      amount: category === "loot" ? amount : Math.max(0, amount),
    };
  });
}
