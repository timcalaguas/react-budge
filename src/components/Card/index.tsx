import Icon from "../Icon";
import { formatToPeso } from "../../utils/general";

interface CardProps {
  money: number;
  icon?: string;
  title: string;
  onSettingsClick?: () => void;
  onCardClick?: () => void;
}

export default function Card({
  money,
  icon,
  title,
  onSettingsClick,
  onCardClick,
}: CardProps) {
  return (
    <div
      onClick={onCardClick}
      className="bg-custom-teal p-4 rounded-3xl relative overflow-hidden cursor-pointer active:scale-[0.99] transition"
    >
      <div className="relative z-10">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          {title}
          {title === "Vault" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSettingsClick?.();
              }}
              aria-label="Vault settings"
              className="p-1 rounded-full hover:bg-white/10 active:scale-95 transition"
            >
              <Icon icon="settings" size={16} />
            </button>
          )}
        </h2>
        <p className="text-2xl font-bold text-green-500">
          {formatToPeso(money)}
        </p>
        <p className="text-[11px] text-white/60 mt-1">
          Tap for bank / e-wallet breakdown
        </p>
      </div>
      <Icon
        icon={icon || "coin"}
        size={120}
        className="absolute text-custom-dark -right-3 -top-3 z-0"
      />
    </div>
  );
}
