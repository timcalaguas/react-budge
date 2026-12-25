import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { LogType } from "../../hook/useTradeLogs";
import { addPartyTabItem, getPartyPeople } from "../../hook/usePartyTabs";
import { getUserAccounts, PHAccount } from "../../utils/phAccounts";
import { formatToPeso } from "../../utils/general";
import { Input } from "../Input";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";

interface TradeModalProps {
  type: "loot" | "save" | "spend";
  open: boolean;
  close: (open: boolean) => void;
  addTradeLog: (
    title: string,
    date: number,
    amount: number,
    type: LogType,
    account?: string
  ) => boolean;
}

type SpendMode = "single" | "itemized" | "equal";

interface LineItem {
  id: string;
  name: string;
  amount: string;
  assignee: string; // "" = Me, otherwise party member name
}

const MODAL_TITLE = {
  loot: "Add Loot",
  save: "Move to Vault",
  spend: "Burn Loot",
};

function createEmptyItem(): LineItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "",
    amount: "",
    assignee: "",
  };
}

export default function TradeLogModal({
  type,
  open,
  close,
  addTradeLog,
}: TradeModalProps) {
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [people, setPeople] = useState<string[]>([]);
  const [accounts, setAccounts] = useState<PHAccount[]>([]);
  const [creditCards, setCreditCards] = useState<
    Array<{ id: string; bank: string; cardName: string; lastFour?: string }>
  >([]);
  const [selectedAccount, setSelectedAccount] = useState("cash");

  // Burn Loot split modes
  const [spendMode, setSpendMode] = useState<SpendMode>("single");
  const [items, setItems] = useState<LineItem[]>([createEmptyItem()]);
  const [splitPeople, setSplitPeople] = useState<string[]>([]);
  const [includeMe, setIncludeMe] = useState(true);

  useEffect(() => {
    if (!open) {
      setTitle("");
      setAmount("");
      setSelectedAccount("cash");
      setSpendMode("single");
      setItems([createEmptyItem()]);
      setSplitPeople([]);
      setIncludeMe(true);
      return;
    }
    setPeople(getPartyPeople());
    setAccounts(getUserAccounts());
    try {
      const raw = localStorage.getItem("creditCards");
      const parsed = raw ? JSON.parse(raw) : [];
      setCreditCards(Array.isArray(parsed) ? parsed : []);
    } catch {
      setCreditCards([]);
    }
  }, [open]);

  const itemizedTotal = items.reduce(
    (sum, item) => sum + (parseFloat(item.amount) || 0),
    0
  );

  const equalAmountNum = parseFloat(amount) || 0;
  const participantCount = splitPeople.length + (includeMe ? 1 : 0);
  const equalShare =
    participantCount > 0 ? equalAmountNum / participantCount : 0;

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev
    );
  };

  const toggleSplitPerson = (person: string) => {
    setSplitPeople((prev) =>
      prev.includes(person)
        ? prev.filter((p) => p !== person)
        : [...prev, person]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();

    if (type === "spend" && spendMode === "itemized") {
      const validItems = items.filter((item) => {
        const amt = parseFloat(item.amount);
        return item.name.trim() && !Number.isNaN(amt) && amt > 0;
      });
      if (validItems.length === 0) {
        toast.error("Please add at least one valid item with a name and amount");
        return;
      }

      const logTitle =
        title.trim() || validItems.map((i) => i.name.trim()).join(", ");
      const ok = addTradeLog(
        logTitle,
        now,
        itemizedTotal,
        type,
        selectedAccount
      );
      if (ok) {
        let bountyCount = 0;
        for (const item of validItems) {
          if (item.assignee) {
            addPartyTabItem(
              item.assignee,
              item.name.trim(),
              parseFloat(item.amount),
              now
            );
            bountyCount += 1;
          }
        }
        if (bountyCount > 0) {
          toast.info(
            `Assigned ${bountyCount} ${bountyCount === 1 ? "bounty" : "bounties"} in Party!`
          );
        }
        close(false);
      }
      return;
    }

    if (type === "spend" && spendMode === "equal") {
      if (splitPeople.length === 0) {
        toast.error("Please select at least one party member to split with");
        return;
      }
      if (Number.isNaN(equalAmountNum) || equalAmountNum <= 0) {
        toast.error("Please enter a valid total amount greater than 0");
        return;
      }

      const ok = addTradeLog(
        title.trim(),
        now,
        equalAmountNum,
        type,
        selectedAccount
      );
      if (ok) {
        const roundedShare = Math.round(equalShare * 100) / 100;
        for (const person of splitPeople) {
          addPartyTabItem(person, title.trim(), roundedShare, now);
        }
        toast.info(
          `Split ${formatToPeso(roundedShare)} each across ${splitPeople.length} party ${splitPeople.length === 1 ? "member" : "members"}!`
        );
        close(false);
      }
      return;
    }

    // Default single entry
    const numericAmount = parseFloat(amount);
    const ok = addTradeLog(title, now, numericAmount, type, selectedAccount);
    if (ok) {
      close(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => close(false)}
      id="trade-log-modal-title"
      title={MODAL_TITLE[type]}
    >
      <form onSubmit={handleSubmit}>
        {type === "spend" && (
          <div className="flex bg-custom-dark/70 p-1 rounded-xl mb-4 gap-1">
            {(
              [
                { id: "single", label: "Single" },
                { id: "itemized", label: "By Item" },
                { id: "equal", label: "Split Equal" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSpendMode(mode.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition ${
                  spendMode === mode.id
                    ? "bg-white text-custom-dark shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        )}

        <Input
          label={type === "spend" && spendMode === "itemized" ? "entry / receipt (optional)" : "entry"}
          setValue={setTitle}
          value={title}
          type="text"
          placeholder={
            type === "spend" && spendMode === "itemized"
              ? "e.g. Dinner at Jollibee"
              : "e.g. Salary, Groceries"
          }
        />

        {type === "spend" && spendMode === "itemized" ? (
          <div className="mb-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium uppercase tracking-wide text-white/70">
                items ({items.length})
              </label>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, createEmptyItem()])}
                className="text-xs font-medium text-custom-light hover:text-white"
              >
                + Add Item
              </button>
            </div>

            {items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-custom-dark/60 border border-white/10 rounded-xl p-2.5 space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateItem(item.id, { name: e.target.value })
                    }
                    placeholder={`Item ${idx + 1}`}
                    className="flex-1 min-w-0 bg-custom-dark/90 border border-white/10 text-white text-sm placeholder:text-white/35 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-light/60"
                  />
                  <input
                    type="number"
                    value={item.amount}
                    onChange={(e) =>
                      updateItem(item.id, { amount: e.target.value })
                    }
                    placeholder="0"
                    min="0"
                    step="any"
                    className="w-24 bg-custom-dark/90 border border-white/10 text-white text-sm placeholder:text-white/35 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-light/60 tabular-nums"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Assign bounty for item ${idx + 1}`}
                    value={item.assignee}
                    onChange={(e) =>
                      updateItem(item.id, { assignee: e.target.value })
                    }
                    className="flex-1 bg-custom-dark/90 border border-white/10 text-white text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-custom-light/60"
                  >
                    <option value="">Me (Personal)</option>
                    {people.map((p) => (
                      <option key={p} value={p}>
                        Bounty: {p}
                      </option>
                    ))}
                  </select>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center bg-custom-teal/50 border border-white/10 rounded-xl px-3.5 py-2.5">
              <span className="text-xs uppercase tracking-wide text-white/75">
                Total
              </span>
              <span className="text-base font-bold text-green-400 tabular-nums">
                {formatToPeso(itemizedTotal)}
              </span>
            </div>
          </div>
        ) : (
          <Input
            label={
              type === "spend" && spendMode === "equal"
                ? "total amount"
                : "amount"
            }
            setValue={setAmount}
            value={amount}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />
        )}

        {type === "spend" && spendMode === "equal" && (
          <div className="mb-3 bg-custom-dark/60 border border-white/10 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-wide text-white/70">
                split bounties with
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMe}
                  onChange={(e) => setIncludeMe(e.target.checked)}
                  className="rounded accent-custom-teal"
                />
                Include me
              </label>
            </div>
            {people.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {people.map((person) => {
                  const active = splitPeople.includes(person);
                  return (
                    <button
                      key={person}
                      type="button"
                      onClick={() => toggleSplitPerson(person)}
                      className={`text-xs px-3 py-1.5 rounded-full transition active:scale-95 ${
                        active
                          ? "bg-white text-custom-dark font-semibold"
                          : "bg-custom-teal/60 text-white/80 hover:bg-custom-teal"
                      }`}
                    >
                      {person}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-white/55 mb-2">
                Add party members in the Party tab to split bills.
              </p>
            )}
            {participantCount > 0 && equalAmountNum > 0 && (
              <p className="text-xs text-green-400 font-medium tabular-nums">
                {formatToPeso(equalShare)} each ({participantCount}{" "}
                {participantCount === 1 ? "person" : "people"})
              </p>
            )}
          </div>
        )}

        <Select
          id="trade-account"
          label={type === "loot" ? "to account" : "from account"}
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          wrapperClassName="mb-3"
          options={[
            ...accounts.map((acc) => ({
              value: acc.id,
              label: `${acc.name} (${acc.category})`,
            })),
            ...(type === "spend"
              ? creditCards.map((card) => ({
                  value: `cc:${card.id}`,
                  label: `${card.bank} ${card.cardName}${
                    card.lastFour ? ` •••• ${card.lastFour}` : ""
                  } (Credit Card)`,
                }))
              : []),
          ]}
        />

        <Button type="submit" fullWidth className="mt-1">
          Add Log
        </Button>
      </form>
    </Modal>
  );
}
