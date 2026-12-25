import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { LogType } from "../../hook/useTradeLogs";
import { addPartyTabItem, getPartyPeople } from "../../hook/usePartyTabs";
import { getUserAccounts, PHAccount } from "../../utils/phAccounts";
import { parseReceiptText } from "../../utils/receiptParser";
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

const MODAL_TITLE = {
  loot: "Add Loot",
  save: "Move to Vault",
  spend: "Burn Loot",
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
  const [people, setPeople] = useState<string[]>([]);
  const [selectedPerson, setSelectedPerson] = useState("");
  const [newPersonName, setNewPersonName] = useState("");
  const [accounts, setAccounts] = useState<PHAccount[]>([]);
  const [creditCards, setCreditCards] = useState<
    Array<{ id: string; bank: string; cardName: string; lastFour?: string }>
  >([]);
  const [selectedAccount, setSelectedAccount] = useState("cash");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setScanning(false);
      setProgress(0);
      setRawText("");
      setShowRawText(false);
      setSelectedPerson("");
      setNewPersonName("");
      setSelectedAccount("cash");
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
        toast.success(
          `Scanned receipt: ${parsed.title || "Entry"} — ₱${parsed.amount}`
        );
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
    const numericAmount = parseFloat(amount);
    const owedBy =
      selectedPerson === "__new__" ? newPersonName.trim() : selectedPerson;

    if (selectedPerson === "__new__" && !owedBy) {
      toast.error("Please enter the person's name");
      return;
    }

    const now = Date.now();
    const ok = addTradeLog(title, now, numericAmount, type, selectedAccount);
    if (ok) {
      if (owedBy) {
        addPartyTabItem(owedBy, title, numericAmount, now);
        toast.info(`Added to Party tab under ${owedBy}`);
      }
      close(false);
      setTitle("");
      setAmount("");
      setRawText("");
      setShowRawText(false);
      setSelectedPerson("");
      setNewPersonName("");
      setSelectedAccount("cash");
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => close(false)}
      id="trade-log-modal-title"
      title={MODAL_TITLE[type]}
      headerAction={
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleReceiptUpload}
          />
          <Button
            variant="ghost"
            size="sm"
            disabled={scanning}
            onClick={() => fileInputRef.current?.click()}
          >
            {scanning ? `${progress}%` : "Scan Receipt"}
          </Button>
        </>
      }
    >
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

        {rawText && (
          <div className="mb-3">
            <Select
              id="owed-by"
              label="who owes you this? (abono)"
              value={selectedPerson}
              onChange={(e) => setSelectedPerson(e.target.value)}
              wrapperClassName="mb-2"
              options={[
                { value: "", label: "Me (Personal)" },
                ...people.map((p) => ({ value: p, label: p })),
                { value: "__new__", label: "+ Add new person..." },
              ]}
            />

            {selectedPerson === "__new__" && (
              <Input
                label="person's name"
                setValue={setNewPersonName}
                value={newPersonName}
                type="text"
                placeholder="e.g. Juan"
              />
            )}

            <button
              type="button"
              onClick={() => setShowRawText((prev) => !prev)}
              className="text-xs text-white/65 hover:text-white underline"
            >
              {showRawText ? "Hide scanned text" : "Show scanned text"}
            </button>
            {showRawText && (
              <pre className="mt-1.5 text-xs bg-custom-dark/80 border border-white/10 p-2.5 rounded-xl max-h-28 overflow-auto whitespace-pre-wrap text-white/75">
                {rawText}
              </pre>
            )}
          </div>
        )}

        <Button type="submit" fullWidth disabled={scanning} className="mt-1">
          Add Log
        </Button>
      </form>
    </Modal>
  );
}
