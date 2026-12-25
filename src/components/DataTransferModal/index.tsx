import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

interface DataTransferModalProps {
  open: boolean;
  onClose: () => void;
}

const BACKUP_KEYS = [
  "tradeLogs",
  "totals",
  "stashes",
  "creditCards",
  "userAccounts",
  "partyTabs",
  "theme",
];

interface BackupPayload {
  app: "react-budge";
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

function buildBackupPayload(): BackupPayload {
  const data: Record<string, string> = {};
  for (const key of BACKUP_KEYS) {
    const val = localStorage.getItem(key);
    if (val !== null) {
      data[key] = val;
    }
  }
  return {
    app: "react-budge",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

function applyBackup(rawText: string): boolean {
  try {
    const parsed = JSON.parse(rawText.trim()) as Partial<BackupPayload>;
    if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object") {
      toast.error("Invalid backup format");
      return false;
    }

    let restoredCount = 0;
    for (const key of BACKUP_KEYS) {
      const value = parsed.data[key];
      if (typeof value === "string") {
        localStorage.setItem(key, value);
        restoredCount++;
      }
    }

    if (restoredCount === 0) {
      toast.error("Backup file has no recognizable data");
      return false;
    }

    toast.success("Data restored! Reloading...");
    setTimeout(() => {
      window.location.reload();
    }, 600);
    return true;
  } catch {
    toast.error("Could not read backup data");
    return false;
  }
}

export default function DataTransferModal({
  open,
  onClose,
}: DataTransferModalProps) {
  const [pasteText, setPasteText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    const payload = buildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `budge-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup file downloaded!");
  };

  const handleCopy = async () => {
    try {
      const payload = JSON.stringify(buildBackupPayload());
      await navigator.clipboard.writeText(payload);
      toast.success("Backup copied to clipboard!");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (applyBackup(reader.result)) {
          onClose();
        }
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePasteImport = () => {
    if (!pasteText.trim()) {
      toast.error("Paste your backup data first");
      return;
    }
    if (applyBackup(pasteText)) {
      setPasteText("");
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      id="data-transfer-title"
      title="Transfer Data"
      subtitle="Move your logs, vault, stashes & cards to another device"
    >
      <div className="space-y-4">
        <div className="bg-custom-dark/60 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
            Export from this device
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" fullWidth onClick={handleDownload}>
              Download .json
            </Button>
            <Button variant="secondary" size="sm" fullWidth onClick={handleCopy}>
              Copy Data
            </Button>
          </div>
        </div>

        <div className="bg-custom-dark/60 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
            Import to this device
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="primary"
            size="sm"
            fullWidth
            onClick={() => fileInputRef.current?.click()}
          >
            Upload .json Backup
          </Button>

          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Or paste copied backup data here..."
            rows={3}
            className="w-full rounded-xl bg-custom-slate/80 border border-white/10 px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-custom-light"
          />
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={handlePasteImport}
          >
            Restore from Pasted Data
          </Button>
        </div>

        <p className="text-[11px] text-white/50 text-center">
          Importing replaces your current data on this device.
        </p>
      </div>
    </Modal>
  );
}
