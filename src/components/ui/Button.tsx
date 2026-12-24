import { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-custom-dark hover:bg-white/90 focus-visible:ring-white/60",
  secondary:
    "bg-custom-teal text-white border border-white/10 hover:bg-custom-teal/85 focus-visible:ring-custom-light/60",
  danger:
    "bg-red-500/90 text-white hover:bg-red-500 focus-visible:ring-red-400/60",
  ghost:
    "bg-white/10 text-white/85 hover:bg-white/20 hover:text-white focus-visible:ring-white/40",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "text-xs px-3 py-1.5 min-h-[32px] rounded-full",
  md: "text-sm px-4 py-2.5 min-h-[44px] rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-medium transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    />
  );
}
