import { useEffect, useState } from "react";
import { Input } from "../Input";
import { formatToPeso } from "../../utils/general";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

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

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawFromVault(parseFloat(withdrawAmount), note)) {
      setWithdrawAmount("");
      setNote("");
      close(false);
    }
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (setVaultBalance(parseFloat(newBalance))) {
      close(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => close(false)}
      id="vault-settings-title"
      title="Vault Settings"
      subtitle={`Current Vault: ${formatToPeso(vaultBalance)}`}
    >
      <div className="flex bg-custom-dark/70 p-1 rounded-xl mb-4">
        <button
          type="button"
          onClick={() => setTab("withdraw")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition ${
            tab === "withdraw"
              ? "bg-white text-custom-dark shadow-sm"
              : "text-white/70 hover:text-white"
          }`}
        >
          Withdraw
        </button>
        <button
          type="button"
          onClick={() => setTab("adjust")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition ${
            tab === "adjust"
              ? "bg-white text-custom-dark shadow-sm"
              : "text-white/70 hover:text-white"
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
          <Button type="submit" fullWidth className="mt-1">
            Move to Loot in Hand
          </Button>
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
          <Button type="submit" fullWidth className="mt-1">
            Update Vault Balance
          </Button>
        </form>
      )}
    </Modal>
  );
}
