import { useState } from "react";
import Header from "../components/Header";
import Icon from "../components/Icon";
import { Input } from "../components/Input";
import { Modal } from "../components/ui/Modal";
import { Button } from "../components/ui/Button";
import { Select } from "../components/ui/Select";
import { EmptyState } from "../components/ui/EmptyState";
import {
  CreditCard,
  PH_BANKS,
  useCreditCards,
} from "../hook/useCreditCards";
import { formatToPeso } from "../utils/general";

type ActionMode = "charge" | "pay";

export default function Cards() {
  const { cards, addCard, recordCharge, recordPayment, deleteCard } =
    useCreditCards();

  const [addOpen, setAddOpen] = useState(false);
  const [bank, setBank] = useState(PH_BANKS[0]);
  const [customBank, setCustomBank] = useState("");
  const [cardName, setCardName] = useState("");
  const [lastFour, setLastFour] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [balance, setBalance] = useState("0");
  const [statementDay, setStatementDay] = useState("15");
  const [dueDay, setDueDay] = useState("5");

  const [actionCard, setActionCard] = useState<CreditCard | null>(null);
  const [actionMode, setActionMode] = useState<ActionMode>("charge");
  const [actionAmount, setActionAmount] = useState("");

  const totalLimit = cards.reduce((sum, c) => sum + c.creditLimit, 0);
  const totalUsed = cards.reduce((sum, c) => sum + c.balance, 0);
  const totalAvailable = Math.max(0, totalLimit - totalUsed);

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedBank = bank === "__custom__" ? customBank : bank;
    const ok = addCard({
      bank: resolvedBank,
      cardName,
      lastFour,
      creditLimit: parseFloat(creditLimit),
      balance: parseFloat(balance) || 0,
      statementDay: parseInt(statementDay, 10),
      dueDay: parseInt(dueDay, 10),
    });

    if (ok) {
      setBank(PH_BANKS[0]);
      setCustomBank("");
      setCardName("");
      setLastFour("");
      setCreditLimit("");
      setBalance("0");
      setStatementDay("15");
      setDueDay("5");
      setAddOpen(false);
    }
  };

  const handleCardAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionCard) return;
    const amount = parseFloat(actionAmount);
    const ok =
      actionMode === "charge"
        ? recordCharge(actionCard.id, amount)
        : recordPayment(actionCard.id, amount);

    if (ok) {
      setActionAmount("");
      setActionCard(null);
    }
  };

  return (
    <div className="min-h-screen bg-custom-dark z-0">
      <Header />
      <div className="w-full px-4 pb-7">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon icon="dollar" size={20} className="text-custom-light" />
            <h4 className="text-xl text-white font-semibold tracking-tight">
              Credit Cards
            </h4>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
            + Add Card
          </Button>
        </div>

        <p className="text-sm text-white/60 mb-4">
          Track bank credit cards, limits, utilization, and due dates.
        </p>

        {cards.length > 0 && (
          <div className="bg-custom-teal/70 border border-white/10 rounded-3xl p-4 mb-4 flex justify-between items-center shadow-lg shadow-black/20">
            <div>
              <p className="text-[11px] font-medium text-white/70 uppercase tracking-wider">
                Available Credit
              </p>
              <p className="text-2xl font-bold text-green-400 tabular-nums">
                {formatToPeso(totalAvailable)}
              </p>
            </div>
            <div className="text-right text-xs text-white/75 space-y-0.5 tabular-nums">
              <p>Used: {formatToPeso(totalUsed)}</p>
              <p>Limit: {formatToPeso(totalLimit)}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {cards.length > 0 ? (
            cards.map((card) => {
              const available = Math.max(0, card.creditLimit - card.balance);
              const pct = Math.min(
                100,
                card.creditLimit > 0
                  ? Math.round((card.balance / card.creditLimit) * 100)
                  : 0
              );

              return (
                <div
                  key={card.id}
                  className="bg-custom-slate/90 border border-white/10 rounded-2xl p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-custom-light font-semibold">
                        {card.bank}
                      </p>
                      <h6 className="text-white font-semibold">
                        {card.cardName}
                        {card.lastFour ? ` •••• ${card.lastFour}` : ""}
                      </h6>
                    </div>
                    <span className="text-xs font-medium text-white/70 tabular-nums">
                      {pct}% used
                    </span>
                  </div>

                  <div className="w-full h-2 bg-custom-dark rounded-full overflow-hidden mb-2.5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 80
                          ? "bg-red-400"
                          : pct >= 50
                          ? "bg-yellow-400"
                          : "bg-green-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-xs text-white/75 mb-1 tabular-nums">
                    <span>Used: {formatToPeso(card.balance)}</span>
                    <span>Limit: {formatToPeso(card.creditLimit)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-white/55 mb-3">
                    <span>Available: {formatToPeso(available)}</span>
                    <span>
                      Stmt: {card.statementDay} • Due: {card.dueDay}
                    </span>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActionCard(card);
                        setActionMode("charge");
                        setActionAmount("");
                      }}
                    >
                      Charge
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setActionCard(card);
                        setActionMode("pay");
                        setActionAmount("");
                      }}
                    >
                      Pay
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      aria-label={`Delete ${card.bank} ${card.cardName}`}
                      onClick={() => deleteCard(card.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState>
              No credit cards added yet. Tap <strong>+ Add Card</strong> to
              start.
            </EmptyState>
          )}
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        id="add-card-title"
        title="Add Credit Card"
      >
        <form onSubmit={handleAddCard}>
          <Select
            id="card-bank"
            label="bank"
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            wrapperClassName="mb-3"
            options={[
              ...PH_BANKS.map((b) => ({ value: b, label: b })),
              { value: "__custom__", label: "Other Bank..." },
            ]}
          />

          {bank === "__custom__" && (
            <Input
              label="custom bank name"
              setValue={setCustomBank}
              value={customBank}
              type="text"
              placeholder="e.g. HSBC"
            />
          )}

          <Input
            label="card name"
            setValue={setCardName}
            value={cardName}
            type="text"
            placeholder="e.g. Rewards Platinum"
          />
          <Input
            label="last 4 digits (optional)"
            setValue={setLastFour}
            value={lastFour}
            type="text"
            placeholder="e.g. 1234"
          />
          <Input
            label="credit limit"
            setValue={setCreditLimit}
            value={creditLimit}
            type="number"
            placeholder="50000"
            min="0"
            step="any"
          />
          <Input
            label="current balance"
            setValue={setBalance}
            value={balance}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="statement day"
              setValue={setStatementDay}
              value={statementDay}
              type="number"
              placeholder="15"
              min="1"
              step="1"
            />
            <Input
              label="due day"
              setValue={setDueDay}
              value={dueDay}
              type="number"
              placeholder="5"
              min="1"
              step="1"
            />
          </div>

          <Button type="submit" fullWidth className="mt-1">
            Save Card
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(actionCard)}
        onClose={() => setActionCard(null)}
        id="card-action-title"
        title={actionMode === "charge" ? "Record Charge" : "Record Payment"}
        subtitle={
          actionCard
            ? `${actionCard.bank} ${actionCard.cardName} • Used: ${formatToPeso(
                actionCard.balance
              )} / ${formatToPeso(actionCard.creditLimit)}`
            : undefined
        }
      >
        <form onSubmit={handleCardAction}>
          <Input
            label="amount"
            setValue={setActionAmount}
            value={actionAmount}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />
          <Button type="submit" fullWidth className="mt-1">
            {actionMode === "charge" ? "Add Charge" : "Apply Payment"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
