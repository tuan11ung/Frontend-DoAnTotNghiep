/** Display queue numbers with at least three digits, without truncating larger numbers. */
export function formatQueueNumber(value: number | null | undefined, fallback = '-'): string {
  if (value == null || !Number.isSafeInteger(value) || value < 0) return fallback;
  return String(value).padStart(3, '0');
}
