export interface ParsedReceipt {
  title: string;
  amount: number | null;
  rawText: string;
}

const TOTAL_KEYWORDS = [
  "grand total",
  "amount due",
  "total due",
  "total amount",
  "net total",
  "total",
];

function parseAmountToken(raw: string): number | null {
  const cleaned = raw.replace(/[, \s]/g, "");
  const value = parseFloat(cleaned);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Extracts a likely total amount and merchant/title from OCR receipt text.
 */
export function parseReceiptText(text: string): ParsedReceipt {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  // Heuristic 1: First meaningful non-numeric line as merchant/title
  const titleLine =
    lines.find((line) => /[a-zA-Z]{2,}/.test(line) && line.length >= 3) || "";
  const title = titleLine.replace(/\s{2,}/g, " ").slice(0, 60);

  const amountRegex = /(?:₱|PHP|Php|P)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})|\d+\.\d{2})/g;

  // Heuristic 2: Look for lines containing total keywords (bottom-up prefers final total)
  let amount: number | null = null;
  for (let i = lines.length - 1; i >= 0; i--) {
    const lower = lines[i].toLowerCase();
    if (
      TOTAL_KEYWORDS.some((kw) => lower.includes(kw)) &&
      !lower.includes("subtotal") &&
      !lower.includes("sub total") &&
      !lower.includes("sub-total")
    ) {
      const matches = Array.from(lines[i].matchAll(amountRegex));
      if (matches.length > 0) {
        const lastMatch = matches[matches.length - 1][1];
        const parsed = parseAmountToken(lastMatch);
        if (parsed !== null) {
          amount = parsed;
          break;
        }
      }
    }
  }

  // Fallback: pick the largest decimal currency amount found on the receipt
  if (amount === null) {
    let maxVal = 0;
    for (const line of lines) {
      for (const match of line.matchAll(amountRegex)) {
        const parsed = parseAmountToken(match[1]);
        if (parsed !== null && parsed > maxVal) {
          maxVal = parsed;
        }
      }
    }
    amount = maxVal > 0 ? maxVal : null;
  }

  return {
    title,
    amount,
    rawText: text,
  };
}
