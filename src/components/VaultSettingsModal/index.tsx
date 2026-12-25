import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../Input";
import { formatToPeso } from "../../utils/general";
import { getStashesSummary } from "../../hook/useStashes";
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
  const navigate = useNavigate();
  const [tab, setTab] = useState<VaultTab>("withdraw");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [note, setNote] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [stashSummary, setStashSummary] = useState({ count: 0, totalStashed: 0 });

  useEffect(() => {
    if (open) {
      setWithdrawAmount("");
      setNote("");
      setNewBalance(String(vaultBalance));
      setStashSummary(getStashesSummary());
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
      <div className="flex items-center justify-between bg-custom-teal/40 border border-white/10 px-3.5 py-3 rounded-2xl mb-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-white/65">
            Stashes ({stashSummary.count})
          </p>
          <p className="text-sm font-semibold text-green-400 tabular-nums">
            {formatToPeso(stashSummary.totalStashed)} allocated
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            close(false);
            navigate("/stashes");
          }}
        >
          Manage Stashes
        </Button>
      </div>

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
