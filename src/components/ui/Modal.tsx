import { ReactNode, useEffect, useRef, useState } from "react";
import Icon from "../Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  id?: string;
  children: ReactNode;
  headerAction?: ReactNode;
}

const DISMISS_THRESHOLD = 90;

/**
 * Reusable HIG-inspired modal sheet with frosted backdrop,
 * swipe-down-to-close gesture on mobile, Escape-key and backdrop
 * dismissal, and accessible heading.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  id = "modal-title",
  children,
  headerAction,
}: ModalProps) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setDragY(0);
      setDragging(false);
      startYRef.current = null;
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
    setDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      setDragY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragY > DISMISS_THRESHOLD) {
      setDragY(0);
      setDragging(false);
      startYRef.current = null;
      onClose();
      return;
    }
    setDragY(0);
    setDragging(false);
    startYRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
    >
      <div
        className={`relative w-full sm:max-w-md bg-custom-slate/95 backdrop-blur-2xl border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl shadow-black/50 max-h-[90vh] flex flex-col ${
          dragging ? "" : "transition-transform duration-200 ease-out"
        }`}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle / swipe-to-close zone */}
        <div
          className="sm:hidden -mt-2 pt-2 pb-3 cursor-grab active:cursor-grabbing touch-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div className="w-10 h-1 bg-white/25 rounded-full mx-auto" />
        </div>

        <div
          className="flex items-start justify-between gap-3 mb-4"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div className="min-w-0">
            <h5
              id={id}
              className="text-lg font-semibold text-white tracking-tight truncate"
            >
              {title}
            </h5>
            {subtitle && (
              <p className="text-xs text-white/65 mt-0.5">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="grid place-items-center w-8 h-8 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white active:scale-95 transition"
            >
              <Icon icon="close" size={16} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
