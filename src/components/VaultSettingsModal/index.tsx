import { useEffect, useState } from "react";
import { Input } from "../Input";
import Icon from "../Icon";
import { formatToPeso } from "../../utils/general";

interface VaultSettingsModalProps {
  open: boolean;
  vaultBalance: number;
  close: (open: boolean) => void;
  withdrawFromVault: (amount: number, note?: string) => boolean;
  setVaultBalance: (newBalance: number) => boolean;
}

type VaultTab = "withdraw" | "adjust";

export default function VaultSettingsModal({
  open,
  vaultBalance,
  close,
  withdrawFromVault,
  setVaultBalance,
}: VaultSettingsModalProps) {
  const [tab, setTab] = useState<VaultTab>("withdraw");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [note, setNote] = useState("");
  const [newBalance, setNewBalance] = useState("");

  useEffect(() => {
    if (open) {
      setWithdrawAmount("");
      setNote("");
      setNewBalance(String(vaultBalance));
    }
  }, [open, vaultBalance]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  if (!open) return null;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = withdrawFromVault(parseFloat(withdrawAmount), note);
    if (ok) {
      setWithdrawAmount("");
      setNote("");
      close(false);
    }
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = setVaultBalance(parseFloat(newBalance));
    if (ok) {
      close(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md grid place-items-center"
      onClick={() => close(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-settings-title"
    >
      <div
        className="relative w-11/12 max-w-md bg-custom-teal p-4 rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h5 id="vault-settings-title" className="uppercase mb-1 font-semibold">
          Vault Settings
        </h5>
        <p className="text-sm text-white/70 mb-3">
          Current Vault: {formatToPeso(vaultBalance)}
        </p>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setTab("withdraw")}
            className={`flex-1 py-1.5 px-2 rounded text-sm font-medium transition-colors ${
              tab === "withdraw"
                ? "bg-white text-custom-teal"
                : "bg-custom-dark/60 text-white/80 hover:bg-custom-dark"
            }`}
          >
            Withdraw
          </button>
          <button
            type="button"
            onClick={() => setTab("adjust")}
            className={`flex-1 py-1.5 px-2 rounded text-sm font-medium transition-colors ${
              tab === "adjust"
                ? "bg-white text-custom-teal"
                : "bg-custom-dark/60 text-white/80 hover:bg-custom-dark"
            }`}
          >
            Set Balance
          </button>
        </div>

        {tab === "withdraw" ? (
          <form onSubmit={handleWithdraw}>
            <Input
              label="note (optional)"
              setValue={setNote}
              value={note}
              type="text"
              placeholder="Vault Withdrawal"
            />
            <Input
              label="amount"
              setValue={setWithdrawAmount}
              value={withdrawAmount}
              type="number"
              placeholder="0"
              min="0"
              step="any"
            />
            <button
              type="submit"
              className="bg-white text-custom-teal font-medium px-2 py-2 rounded w-full hover:bg-white/90 active:scale-[0.99] transition"
            >
              Move to Loot in Hand
            </button>
          </form>
        ) : (
          <form onSubmit={handleAdjust}>
            <Input
              label="new vault balance"
              setValue={setNewBalance}
              value={newBalance}
              type="number"
              placeholder="0"
              min="0"
              step="any"
            />
            <button
              type="submit"
              className="bg-white text-custom-teal font-medium px-2 py-2 rounded w-full hover:bg-white/90 active:scale-[0.99] transition"
            >
              Update Vault Balance
            </button>
          </form>
        )}

        <button
          type="button"
          aria-label="Close Vault Settings"
          className="absolute bg-red-600 p-2 rounded-full -right-2 -top-2 hover:bg-red-500 transition"
          onClick={() => close(false)}
        >
          <Icon icon="close" size={16} />
        </button>
      </div>
    </div>
  );
}
