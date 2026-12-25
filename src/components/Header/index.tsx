import { useState } from "react";
import { Link } from "react-router-dom";
import DataTransferModal from "../DataTransferModal";

export default function Header() {
  const [transferOpen, setTransferOpen] = useState(false);

  return (
    <>
      <header className="flex justify-between items-center px-4 py-4 mb-3">
        <Link to={"/"} className="text-2xl font-bold text-white">
          BUDGE
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTransferOpen(true)}
            aria-label="Transfer data"
            title="Transfer data to another device"
            className="text-xs font-medium text-white/80 hover:text-white bg-custom-slate/90 border border-white/10 px-3 py-1.5 rounded-full transition active:scale-95"
          >
            Sync
          </button>
        </div>
      </header>

      <DataTransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
      />
    </>
  );
}
