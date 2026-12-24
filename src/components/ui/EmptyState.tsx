import { ReactNode } from "react";

interface EmptyStateProps {
  children: ReactNode;
}

export function EmptyState({ children }: EmptyStateProps) {
  return (
    <div className="text-center text-sm text-white/60 py-8 px-4 border border-dashed border-white/15 rounded-2xl bg-custom-slate/30">
      {children}
    </div>
  );
}
