// MongoDB documents imported from JSON/CSV sometimes hold money fields as
// strings ("50000", "0.0", ""). Adding those in JS concatenates instead of
// summing, so every money field is coerced through here before leaving the API.
export function toNum(value: unknown, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (value && typeof (value as any).toString === "function" && typeof value === "object") {
    // BSON Decimal128 / Int32 / Double wrappers
    value = (value as any).toString();
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[,₹\s]/g, "");
    if (cleaned === "") return fallback;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

export function toNumOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  return toNum(value, 0);
}
