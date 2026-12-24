interface InputProps {
  label: string;
  setValue: (e: string) => void;
  value: string | number;
  type: string;
  placeholder?: string;
  min?: string;
  step?: string;
}

export function Input({
  label,
  setValue,
  value,
  type,
  placeholder,
  min,
  step,
}: InputProps) {
  return (
    <div className="relative flex flex-col mb-3">
      <label className="mb-1.5 text-xs font-medium uppercase tracking-wide text-white/70">
        {label}
      </label>
      <input
        type={type}
        onChange={(e) => setValue(e.target.value)}
        value={value}
        placeholder={placeholder}
        min={min}
        step={step}
        className="bg-custom-dark/90 border border-white/10 text-white text-sm placeholder:text-white/35 px-3.5 py-2.5 min-h-[44px] rounded-xl focus:outline-none focus:ring-2 focus:ring-custom-light/60 transition"
      />
    </div>
  );
}
