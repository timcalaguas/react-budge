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
    <div className="relative flex flex-col">
      <label className="mb-1">{label}</label>
      <input
        type={type}
        onChange={(e) => setValue(e.target.value)}
        value={value}
        placeholder={placeholder}
        min={min}
        step={step}
        className="bg-custom-dark px-3 py-2 rounded mb-3"
      />
    </div>
  );
}
