import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { LogType } from "../../hook/useTradeLogs";
import { parseReceiptText } from "../../utils/receiptParser";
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
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rawText, setRawText] = useState("");
  const [showRawText, setShowRawText] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (!open) {
      setScanning(false);
      setProgress(0);
      setRawText("");
      setShowRawText(false);
    }
  }, [open]);

  if (!open) return null;

  const handleReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setProgress(0);
    setRawText("");
    setShowRawText(false);

    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const {
        data: { text },
      } = await worker.recognize(file);
      await worker.terminate();

      const parsed = parseReceiptText(text);
      setRawText(parsed.rawText);

      if (parsed.title) setTitle(parsed.title);
      if (parsed.amount !== null) setAmount(String(parsed.amount));

      if (parsed.amount !== null) {
        toast.success(`Scanned receipt: ${parsed.title || "Entry"} — ₱${parsed.amount}`);
      } else {
        toast.info("Receipt scanned. Please verify the amount manually.");
      }
    } catch {
      toast.error("Failed to scan receipt. Please try another image.");
    } finally {
      setScanning(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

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
      setRawText("");
      setShowRawText(false);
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
        <div className="flex items-center justify-between mb-3 pr-4">
          <h5 id="trade-log-modal-title" className="uppercase font-semibold">
            {MODAL_TITLE[type]}
          </h5>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleReceiptUpload}
          />
          <button
            type="button"
            disabled={scanning}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs bg-custom-dark text-white px-2.5 py-1.5 rounded hover:bg-custom-dark/80 disabled:opacity-60 transition"
          >
            {scanning ? `Scanning ${progress}%` : "Scan Receipt"}
          </button>
        </div>

        {scanning && (
          <div className="w-full bg-custom-dark rounded-full h-1.5 mb-3 overflow-hidden">
            <div
              className="bg-green-400 h-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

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

          {rawText && (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => setShowRawText((prev) => !prev)}
                className="text-xs text-white/75 underline mb-1"
              >
                {showRawText ? "Hide scanned text" : "Show scanned text"}
              </button>
              {showRawText && (
                <pre className="text-xs bg-custom-dark/80 p-2 rounded max-h-28 overflow-auto whitespace-pre-wrap text-white/80">
                  {rawText}
                </pre>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={scanning}
            className="bg-white text-custom-teal font-medium px-2 py-2 rounded w-full hover:bg-white/90 active:scale-[0.99] disabled:opacity-60 transition"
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
