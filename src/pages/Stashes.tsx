import { useState } from "react";
import Header from "../components/Header";
import Icon from "../components/Icon";
import { Input } from "../components/Input";
import { Modal } from "../components/ui/Modal";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { FundSource, StashGoal, useStashes } from "../hook/useStashes";
import { formatToPeso } from "../utils/general";

const GOAL_ICONS = [
  { id: "plane", label: "Travel" },
  { id: "home", label: "Home" },
  { id: "shield", label: "Emergency" },
  { id: "car", label: "Car" },
  { id: "laptop", label: "Tech" },
  { id: "gift", label: "Gifts" },
  { id: "graduation-cap", label: "Education" },
  { id: "shopping-bag", label: "Shopping" },
  { id: "gamepad", label: "Gaming" },
  { id: "heart", label: "Health" },
  { id: "bolt", label: "General" },
];

export default function Stashes() {
  const { stashes, balances, createStash, fundStash, deleteStash } =
    useStashes();

  const [createOpen, setCreateOpen] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalIcon, setGoalIcon] = useState("plane");

  const [fundingGoal, setFundingGoal] = useState<StashGoal | null>(null);
  const [fundAmount, setFundAmount] = useState("");
  const [fundSource, setFundSource] = useState<FundSource>("loot");

  const totalStashed = stashes.reduce((sum, s) => sum + s.saved, 0);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (createStash(goalName, parseFloat(goalTarget), goalIcon)) {
      setGoalName("");
      setGoalTarget("");
      setGoalIcon("plane");
      setCreateOpen(false);
    }
  };

  const handleFundGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundingGoal) return;
    if (fundStash(fundingGoal.id, parseFloat(fundAmount), fundSource)) {
      setFundAmount("");
      setFundingGoal(null);
    }
  };

  return (
    <div className="min-h-screen bg-custom-dark z-0">
      <Header />
      <div className="w-full px-4 pb-7">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon icon="bolt" size={20} className="text-custom-light" />
            <h4 className="text-xl text-white font-semibold tracking-tight">
              Stashes
            </h4>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>
            + New Goal
          </Button>
        </div>

        <p className="text-sm text-white/60 mb-4">
          Sinking funds for your upcoming goals and upgrades.
        </p>

        {stashes.length > 0 && (
          <div className="bg-custom-teal/70 border border-white/10 rounded-3xl p-4 mb-4 flex justify-between items-center shadow-lg shadow-black/20">
            <div>
              <p className="text-[11px] font-medium text-white/70 uppercase tracking-wider">
                Total Stashed
              </p>
              <p className="text-2xl font-bold text-green-400 tabular-nums">
                {formatToPeso(totalStashed)}
              </p>
            </div>
            <div className="text-right text-xs text-white/75 space-y-0.5 tabular-nums">
              <p>Loot: {formatToPeso(balances.loot)}</p>
              <p>Vault: {formatToPeso(balances.vault)}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {stashes.length > 0 ? (
            stashes.map((stash) => {
              const isComplete =
                stash.target > 0 && stash.saved >= stash.target;
              const pct = Math.min(
                100,
                stash.target > 0
                  ? Math.round((stash.saved / stash.target) * 100)
                  : 0
              );
              return (
                <div
                  key={stash.id}
                  className={`bg-custom-slate/90 rounded-2xl p-4 border transition-colors ${
                    isComplete
                      ? "border-green-400/50 shadow-md shadow-green-950/30"
                      : "border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`grid place-items-center w-11 h-11 rounded-2xl bg-custom-dark shrink-0 ${
                          isComplete ? "text-green-400" : "text-custom-light"
                        }`}
                      >
                        <Icon icon={stash.icon} size={22} />
                      </div>
                      <div className="min-w-0">
                        <h6 className="text-white font-semibold truncate">
                          {stash.name}
                        </h6>
                        <p className="text-xs text-white/65 tabular-nums">
                          {formatToPeso(stash.saved)} /{" "}
                          {formatToPeso(stash.target)} ({pct}%)
                        </p>
                      </div>
                    </div>
                    {isComplete && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider bg-green-500/20 text-green-300 border border-green-400/30 px-2.5 py-1 rounded-full">
                        Completed
                      </span>
                    )}
                  </div>

                  <div className="w-full h-2 bg-custom-dark rounded-full overflow-hidden mb-3">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? "bg-green-400" : "bg-custom-light"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    {!isComplete && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setFundingGoal(stash);
                          setFundAmount("");
                          setFundSource("vault");
                        }}
                      >
                        Move Funds
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      size="sm"
                      aria-label={`Delete ${stash.name}`}
                      onClick={() => deleteStash(stash.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState>
              No stashes created yet. Tap <strong>+ New Goal</strong> to start.
            </EmptyState>
          )}
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        id="create-goal-title"
        title="New Stash Goal"
      >
        <form onSubmit={handleCreateGoal}>
          <Input
            label="goal name"
            setValue={setGoalName}
            value={goalName}
            type="text"
            placeholder="e.g. Japan Trip"
          />
          <Input
            label="target amount"
            setValue={setGoalTarget}
            value={goalTarget}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />

          <div className="mb-4">
            <label className="block mb-2 text-xs font-medium uppercase tracking-wide text-white/70">
              icon
            </label>
            <div className="grid grid-cols-4 gap-2">
              {GOAL_ICONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoalIcon(opt.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[11px] transition active:scale-95 ${
                    goalIcon === opt.id
                      ? "bg-white text-custom-dark font-semibold shadow-sm"
                      : "bg-custom-dark/70 border border-white/5 text-white/80 hover:bg-custom-dark"
                  }`}
                >
                  <Icon icon={opt.id} size={18} />
                  <span className="truncate w-full text-center">
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" fullWidth>
            Create Goal
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(fundingGoal)}
        onClose={() => setFundingGoal(null)}
        id="fund-goal-title"
        title={fundingGoal ? `Move to ${fundingGoal.name}` : "Move Funds"}
        subtitle={
          fundingGoal
            ? `Saved: ${formatToPeso(fundingGoal.saved)} / ${formatToPeso(
                fundingGoal.target
              )}`
            : undefined
        }
      >
        <form onSubmit={handleFundGoal}>
          <div className="mb-3">
            <label className="block mb-1.5 text-xs font-medium uppercase tracking-wide text-white/70">
              from
            </label>
            <div className="flex bg-custom-dark/70 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setFundSource("loot")}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition ${
                  fundSource === "loot"
                    ? "bg-white text-custom-dark shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Loot ({formatToPeso(balances.loot)})
              </button>
              <button
                type="button"
                onClick={() => setFundSource("vault")}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition ${
                  fundSource === "vault"
                    ? "bg-white text-custom-dark shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Vault ({formatToPeso(balances.vault)})
              </button>
            </div>
          </div>

          <Input
            label="amount"
            setValue={setFundAmount}
            value={fundAmount}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />

          <Button type="submit" fullWidth className="mt-1">
            Move to Stash
          </Button>
        </form>
      </Modal>
    </div>
  );
}
