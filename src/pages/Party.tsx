import { useState } from "react";
import { toast } from "react-toastify";
import Header from "../components/Header";
import Icon from "../components/Icon";
import { Input } from "../components/Input";
import { Modal } from "../components/ui/Modal";
import { Button } from "../components/ui/Button";
import { Select } from "../components/ui/Select";
import { EmptyState } from "../components/ui/EmptyState";
import { PartyTabItem, usePartyTabs } from "../hook/usePartyTabs";
import { getUserAccounts, PHAccount } from "../utils/phAccounts";
import { formatDate, formatToPeso } from "../utils/general";

function todayDateInput(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Party() {
  const { people, items, togglePaid, removeItem, addPerson, addItem } =
    usePartyTabs();

  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [personModalOpen, setPersonModalOpen] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  const [bountyModalOpen, setBountyModalOpen] = useState(false);
  const [bountyPerson, setBountyPerson] = useState("");
  const [bountyTitle, setBountyTitle] = useState("");
  const [bountyAmount, setBountyAmount] = useState("");
  const [bountyDate, setBountyDate] = useState(todayDateInput());

  const [payingItem, setPayingItem] = useState<PartyTabItem | null>(null);
  const [payAccount, setPayAccount] = useState("cash");
  const [accounts, setAccounts] = useState<PHAccount[]>([]);

  const totalUnpaidAll = items
    .filter((item) => !item.paid)
    .reduce((sum, item) => sum + item.amount, 0);

  const openAddBountyModal = (defaultPerson?: string) => {
    setBountyPerson(defaultPerson ?? selectedPerson ?? people[0] ?? "");
    setBountyTitle("");
    setBountyAmount("");
    setBountyDate(todayDateInput());
    setBountyModalOpen(true);
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPersonName.trim();
    if (!trimmed) {
      toast.error("Please enter a name");
      return;
    }
    if (people.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      toast.error(`${trimmed} is already in your Party`);
      return;
    }
    addPerson(trimmed);
    toast.success(`${trimmed} added to Party!`);
    setNewPersonName("");
    setPersonModalOpen(false);
  };

  const handleAddBounty = (e: React.FormEvent) => {
    e.preventDefault();
    const person = bountyPerson.trim();
    const title = bountyTitle.trim();
    const amount = parseFloat(bountyAmount);

    if (!person) {
      toast.error("Please select or add a person first");
      return;
    }
    if (!title) {
      toast.error("Please enter a description");
      return;
    }
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }

    const timestamp = bountyDate
      ? new Date(`${bountyDate}T12:00:00`).getTime()
      : Date.now();

    addItem(person, title, amount, timestamp);
    toast.success(`Added ${formatToPeso(amount)} for ${person}`);
    setBountyModalOpen(false);
  };

  const personItems = selectedPerson
    ? items
        .filter((item) => item.person === selectedPerson)
        .sort((a, b) => b.date - a.date)
    : [];

  const personUnpaid = personItems
    .filter((item) => !item.paid)
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="min-h-screen bg-custom-dark z-0">
      <Header />
      <div className="w-full px-4 pb-7">
        {selectedPerson ? (
          <>
            <button
              type="button"
              onClick={() => setSelectedPerson(null)}
              className="text-xs font-medium text-custom-light hover:text-white mb-3 inline-flex items-center gap-1 transition"
            >
              ← Back to Party
            </button>

            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xl text-white font-semibold tracking-tight">
                  {selectedPerson}
                </h4>
                <p className="text-xs text-white/60">
                  {personItems.length}{" "}
                  {personItems.length === 1 ? "bounty" : "bounties"}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openAddBountyModal(selectedPerson)}
              >
                + Add Bounty
              </Button>
            </div>

            <div className="bg-custom-teal/70 border border-white/10 rounded-3xl p-4 mb-4 flex justify-between items-center shadow-lg shadow-black/20">
              <span className="text-[11px] font-medium text-white/70 uppercase tracking-wider">
                Unpaid Balance
              </span>
              <span className="text-2xl font-bold text-green-400 tabular-nums">
                {formatToPeso(personUnpaid)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {personItems.length > 0 ? (
                personItems.map((item) => (
                  <div
                    key={item.id}
                    className={`flex justify-between items-center px-4 py-3.5 bg-custom-slate/90 border border-white/10 rounded-2xl transition ${
                      item.paid ? "opacity-55" : ""
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <h6
                        className={`text-white font-medium truncate ${
                          item.paid ? "line-through" : ""
                        }`}
                      >
                        {item.title}
                      </h6>
                      <p className="text-xs text-white/60">
                        {formatDate(item.date)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-base font-semibold tabular-nums">
                        {formatToPeso(item.amount)}
                      </span>
                      <div className="flex gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (item.paid) {
                              togglePaid(item.id);
                            } else {
                              setAccounts(getUserAccounts());
                              setPayAccount("cash");
                              setPayingItem(item);
                            }
                          }}
                        >
                          {item.paid ? "Unpaid" : "Mark Paid"}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          aria-label={`Remove ${item.title}`}
                          onClick={() => removeItem(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState>No bounties for {selectedPerson} yet.</EmptyState>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Icon icon="basket" size={20} className="text-custom-light" />
                <h4 className="text-xl text-white font-semibold tracking-tight">
                  Party
                </h4>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPersonModalOpen(true)}
                >
                  + Person
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openAddBountyModal()}
                >
                  + Bounty
                </Button>
              </div>
            </div>

            <p className="text-sm text-white/60 mb-4">
              Tap a party member to view their bounties and dates.
            </p>

            {totalUnpaidAll > 0 && (
              <div className="bg-custom-teal/70 border border-white/10 rounded-3xl p-4 mb-4 flex justify-between items-center shadow-lg shadow-black/20">
                <span className="text-[11px] font-medium text-white/70 uppercase tracking-wider">
                  Total Owed
                </span>
                <span className="text-2xl font-bold text-green-400 tabular-nums">
                  {formatToPeso(totalUnpaidAll)}
                </span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {people.length > 0 ? (
                people.map((person) => {
                  const pItems = items.filter((item) => item.person === person);
                  const unpaidCount = pItems.filter((i) => !i.paid).length;
                  const unpaidTotal = pItems
                    .filter((i) => !i.paid)
                    .reduce((sum, i) => sum + i.amount, 0);

                  return (
                    <button
                      key={person}
                      type="button"
                      onClick={() => setSelectedPerson(person)}
                      className="w-full text-left flex justify-between items-center px-4 py-3.5 min-h-[56px] bg-custom-slate/90 border border-white/10 rounded-2xl hover:bg-custom-slate active:scale-[0.99] transition"
                    >
                      <div>
                        <h6 className="text-white font-semibold">{person}</h6>
                        <p className="text-xs text-white/60">
                          {pItems.length}{" "}
                          {pItems.length === 1 ? "bounty" : "bounties"}
                          {unpaidCount > 0 ? ` • ${unpaidCount} unpaid` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-semibold tabular-nums ${
                            unpaidTotal > 0 ? "text-green-400" : "text-white/45"
                          }`}
                        >
                          {formatToPeso(unpaidTotal)}
                        </span>
                        <Icon
                          icon="chevron-down"
                          size={16}
                          className="-rotate-90 text-white/45"
                        />
                      </div>
                    </button>
                  );
                })
              ) : (
                <EmptyState>
                  No party members yet. Tap <strong>+ Person</strong> to add
                  one.
                </EmptyState>
              )}
            </div>
          </>
        )}
      </div>

      <Modal
        open={personModalOpen}
        onClose={() => setPersonModalOpen(false)}
        id="add-person-title"
        title="Add Party Member"
      >
        <form onSubmit={handleAddPerson}>
          <Input
            label="name"
            setValue={setNewPersonName}
            value={newPersonName}
            type="text"
            placeholder="e.g. Juan"
          />
          <Button type="submit" fullWidth className="mt-1">
            Add Person
          </Button>
        </form>
      </Modal>

      <Modal
        open={bountyModalOpen}
        onClose={() => setBountyModalOpen(false)}
        id="add-bounty-title"
        title="Add Manual Bounty"
      >
        <form onSubmit={handleAddBounty}>
          {people.length > 0 ? (
            <Select
              id="bounty-person"
              label="person"
              value={bountyPerson}
              onChange={(e) => setBountyPerson(e.target.value)}
              wrapperClassName="mb-3"
              options={[
                { value: "", label: "Select a person" },
                ...people.map((p) => ({ value: p, label: p })),
              ]}
            />
          ) : (
            <Input
              label="person"
              setValue={setBountyPerson}
              value={bountyPerson}
              type="text"
              placeholder="e.g. Juan"
            />
          )}

          <Input
            label="description"
            setValue={setBountyTitle}
            value={bountyTitle}
            type="text"
            placeholder="e.g. Lunch share"
          />
          <Input
            label="amount"
            setValue={setBountyAmount}
            value={bountyAmount}
            type="number"
            placeholder="0"
            min="0"
            step="any"
          />
          <Input
            label="date"
            setValue={setBountyDate}
            value={bountyDate}
            type="date"
          />

          <Button type="submit" fullWidth className="mt-1">
            Save Bounty
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(payingItem)}
        onClose={() => setPayingItem(null)}
        id="mark-paid-title"
        title="Mark Paid"
        subtitle={
          payingItem
            ? `${payingItem.person} — ${payingItem.title} (${formatToPeso(
                payingItem.amount
              )})`
            : undefined
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!payingItem) return;
            togglePaid(payingItem.id, payAccount);
            setPayingItem(null);
          }}
        >
          <Select
            id="pay-account"
            label="where did the payment go?"
            value={payAccount}
            onChange={(e) => setPayAccount(e.target.value)}
            wrapperClassName="mb-4"
            options={accounts.map((acc) => ({
              value: acc.id,
              label: `${acc.name} (${acc.category})`,
            }))}
          />
          <Button type="submit" fullWidth>
            Confirm Paid
          </Button>
        </form>
      </Modal>
    </div>
  );
}
