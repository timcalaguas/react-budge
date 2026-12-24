import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { formatToPeso } from "../../utils/general";
import {
  AccountBreakdownItem,
  addUserAccount,
  computeAccountBreakdown,
  getUserAccountIds,
  PH_ACCOUNTS,
} from "../../utils/phAccounts";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

interface AccountBreakdownModalProps {
  open: boolean;
  category: "loot" | "save" | "spend";
  title: string;
  total: number;
  close: () => void;
}

export default function AccountBreakdownModal({
  open,
  category,
  title,
  total,
  close,
}: AccountBreakdownModalProps) {
  const [breakdown, setBreakdown] = useState<AccountBreakdownItem[]>([]);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const refresh = () => {
    setBreakdown(computeAccountBreakdown(category));
    setAddedIds(getUserAccountIds());
  };

  useEffect(() => {
    if (open) {
      refresh();
      setShowAddPicker(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category]);

  const availableToAdd = PH_ACCOUNTS.filter((a) => !addedIds.includes(a.id));

  const handleAddAccount = (id: string, name: string) => {
    addUserAccount(id);
    refresh();
    toast.success(`Added ${name}`);
  };

  const categories = ["E-Wallet", "Digital Bank", "Bank"] as const;

  return (
    <Modal
      open={open}
      onClose={close}
      id="breakdown-modal-title"
      title={`${title} Breakdown`}
      subtitle={formatToPeso(total)}
    >
      <div className="space-y-2 mb-4">
        {breakdown.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-custom-dark/70 border border-white/5 px-3.5 py-3 rounded-2xl"
          >
            <div>
              <p className="text-sm font-medium text-white">{item.name}</p>
              <p className="text-[11px] text-white/50">{item.category}</p>
            </div>
            <span className="text-sm font-semibold text-white tabular-nums">
              {formatToPeso(item.amount)}
            </span>
          </div>
        ))}
      </div>

      {showAddPicker ? (
        <div className="bg-custom-dark/80 border border-white/10 rounded-2xl p-3.5 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-white/75">
              Add PH Bank / E-Wallet
            </span>
            <button
              type="button"
              onClick={() => setShowAddPicker(false)}
              className="text-xs text-custom-light hover:text-white font-medium"
            >
              Done
            </button>
          </div>
          {availableToAdd.length === 0 ? (
            <p className="text-xs text-white/60">
              All recognized PH banks and e-wallets are already added.
            </p>
          ) : (
            categories.map((cat) => {
              const group = availableToAdd.filter((a) => a.category === cat);
              if (group.length === 0) return null;
              return (
                <div key={cat} className="mb-3 last:mb-0">
                  <p className="text-[10px] uppercase tracking-wider text-white/45 mb-1.5">
                    {cat}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => handleAddAccount(acc.id, acc.name)}
                        className="text-xs bg-custom-teal/90 text-white px-3 py-1.5 rounded-full hover:bg-custom-teal active:scale-95 transition"
                      >
                        + {acc.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <Button fullWidth onClick={() => setShowAddPicker(true)}>
          + Add Bank / E-Wallet
        </Button>
      )}
    </Modal>
  );
}
