import { SelectHTMLAttributes } from "react";
import Icon from "../Icon";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  wrapperClassName?: string;
}

export function Select({
  label,
  id,
  options,
  wrapperClassName = "",
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className={`flex flex-col ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 text-xs font-medium uppercase tracking-wide text-white/70"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`w-full appearance-none bg-custom-dark/90 border border-white/10 text-white text-sm px-3.5 py-2.5 min-h-[44px] rounded-xl pr-9 focus:outline-none focus:ring-2 focus:ring-custom-light/60 transition ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <Icon
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-white/60"
          icon="chevron-down"
          size={16}
        />
      </div>
    </div>
  );
}
