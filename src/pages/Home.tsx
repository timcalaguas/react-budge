import CardSlider from "../components/CardSlider";
import Header from "../components/Header";
import Icon from "../components/Icon";
import TradeLogs from "../components/TradeLogs";
import useTradeLogs, { LogType } from "../hook/useTradeLogs";
import TradeLogModal from "../components/TradeLogModal";
import VaultSettingsModal from "../components/VaultSettingsModal";
import AccountBreakdownModal from "../components/AccountBreakdownModal";
import { LogProps } from "../components/Log";
import { useState } from "react";

export default function Home() {
  const {
    totals,
    addTradeLog,
    tradeLogs,
    withdrawFromVault,
    setVaultBalance,
  } = useTradeLogs({ limit: 5 });

  const [open, setOpen] = useState(false);
  const [vaultSettingsOpen, setVaultSettingsOpen] = useState(false);
  const [breakdownCard, setBreakdownCard] = useState<LogProps | null>(null);
  const [type, setType] = useState<LogType>("loot");

  const openTradeLogModal = (logType: LogType) => {
    setType(logType);
    setOpen(true);
  };

  const vaultBalance = totals[1]?.amount ?? 0;

  return (
    <div className="min-h-screen bg-custom-dark z-0">
      <Header />
      <CardSlider
        totals={totals}
        onVaultSettingsClick={() => setVaultSettingsOpen(true)}
        onCardClick={(total) => setBreakdownCard(total)}
      />
      <div className="w-full px-4 pb-7 mb-3">
        <div className="flex text-white justify-between gap-2">
          <button
            type="button"
            className="flex flex-col items-center justify-center gap-2 w-1/3 cursor-pointer active:scale-95 transition"
            onClick={() => openTradeLogModal("loot")}
          >
            <div className="relative bg-custom-teal p-4 rounded-full hover:bg-custom-teal/80 transition">
              <Icon icon="dollar" size={48} />
            </div>
            Add Loot
          </button>
          <button
            type="button"
            className="flex flex-col items-center justify-center gap-2 w-1/3 cursor-pointer active:scale-95 transition"
            onClick={() => openTradeLogModal("save")}
          >
            <div className="relative bg-custom-teal p-4 rounded-full hover:bg-custom-teal/80 transition">
              <Icon icon="piggy" size={48} />
            </div>
            Move to Vault
          </button>
          <button
            type="button"
            className="flex flex-col items-center justify-center gap-2 w-1/3 cursor-pointer active:scale-95 transition"
            onClick={() => openTradeLogModal("spend")}
          >
            <div className="relative bg-custom-teal p-4 rounded-full hover:bg-custom-teal/80 transition">
              <Icon icon="fire" size={48} />
            </div>
            Burn Loot
          </button>
        </div>
      </div>
      <TradeLogs tradeLogs={tradeLogs} recent={true} />
      <TradeLogModal
        open={open}
        type={type}
        close={setOpen}
        addTradeLog={addTradeLog}
      />
      <VaultSettingsModal
        open={vaultSettingsOpen}
        vaultBalance={vaultBalance}
        close={setVaultSettingsOpen}
        withdrawFromVault={withdrawFromVault}
        setVaultBalance={setVaultBalance}
      />
      <AccountBreakdownModal
        open={Boolean(breakdownCard)}
        category={breakdownCard?.type ?? "loot"}
        title={breakdownCard?.title ?? ""}
        total={breakdownCard?.amount ?? 0}
        close={() => setBreakdownCard(null)}
      />
    </div>
  );
}
