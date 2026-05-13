export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  const text = String(value).trim();
  return text === "" || text.toLowerCase() === "nan";
}

export function cleanText(value: unknown): string {
  if (isEmpty(value)) return "";
  return String(value).trim();
}

export function cleanNumber(value: unknown): number | null {
  if (isEmpty(value)) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const normalized = String(value).replace(/,/g, "").trim();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
