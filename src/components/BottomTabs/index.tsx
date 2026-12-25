import { NavLink } from "react-router-dom";
import Icon from "../Icon";

interface TabItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

const TABS: TabItem[] = [
  { to: "/", label: "Base", icon: "sword", end: true },
  { to: "/trade-logs", label: "Logs", icon: "hand-coin" },
  { to: "/stashes", label: "Stashes", icon: "bolt" },
  { to: "/party", label: "Party", icon: "basket" },
  { to: "/cards", label: "Cards", icon: "dollar" },
];

export default function BottomTabs() {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md"
    >
      <div className="flex items-center justify-around bg-custom-slate/85 backdrop-blur-2xl border border-white/15 rounded-full p-1.5 shadow-2xl shadow-black/50">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[48px] py-1.5 rounded-full text-[11px] font-medium transition-all active:scale-95 ${
                isActive
                  ? "bg-custom-teal text-white shadow-sm"
                  : "text-white/60 hover:text-white"
              }`
            }
          >
            <Icon icon={tab.icon} size={20} />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
