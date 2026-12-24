import { useEffect, useState } from "react";
import { LogType } from "../../hook/useTradeLogs";
import { Input } from "../Input";
import Icon from "../Icon";

interface TradeModalProps {
  type: "loot" | "save" | "spend";
  open: boolean;
  close: (open: boolean) => void;
  addTradeLog: (
    title: string,
    date: number,
    amount: number,
    type: LogType
  ) => boolean;
}

const MODAL_TITLE = {
  loot: "ADD LOOT",
  save: "MOVE TO VAULT",
  spend: "BURN LOOT",
};

export default function TradeLogModal({
  type,
  open,
  close,
  addTradeLog,
}: TradeModalProps) {
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = addTradeLog(
      title,
      new Date().getTime(),
      parseFloat(amount),
      type
    );
    if (ok) {
      close(false);
      setTitle("");
      setAmount("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md grid place-items-center"
      onClick={() => close(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="trade-log-modal-title"
    >
      <div
        className="relative w-11/12 max-w-md bg-custom-teal p-4 rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h5 id="trade-log-modal-title" className="uppercase mb-3 font-semibold">
          {MODAL_TITLE[type]}
        </h5>
        <form onSubmit={handleSubmit}>
          <Input
            label="entry"
            setValue={setTitle}
            value={title}
            type="text"
            placeholder="e.g. Salary, Groceries"
          />
          <Input
            label="amount"
            setValue={setAmount}
            value={amount}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />

          <button
            type="submit"
            className="bg-white text-custom-teal font-medium px-2 py-2 rounded w-full hover:bg-white/90 active:scale-[0.99] transition"
          >
            Add Log
          </button>
        </form>
        <button
          type="button"
          aria-label="Close modal"
          className="absolute bg-red-600 p-2 rounded-full -right-2 -top-2 hover:bg-red-500 transition"
          onClick={() => close(false)}
        >
          <Icon icon="close" size={16} />
        </button>
      </div>
    </div>
  );
}
