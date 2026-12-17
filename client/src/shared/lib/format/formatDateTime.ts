export function formatDateTime(
  date: string | null | undefined,
  fallback = "—",
): string {
  if (!date) return fallback;
  return new Date(date).toLocaleString("ru-RU");
}

export function formatDateOnly(
  date: string | null | undefined,
  fallback = "—",
): string {
  if (!date) return fallback;
  return new Date(date).toLocaleDateString("ru-RU");
}