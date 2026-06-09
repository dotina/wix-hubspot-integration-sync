export function isIncomingNewer(
  incomingMs: number | undefined,
  existingMs: number | undefined,
): boolean {
  if (!existingMs) return true;
  if (!incomingMs) return false;
  return incomingMs >= existingMs;
}

export function parseDateMs(value: unknown): number | undefined {
  if (value == null) return undefined;
  const ms = new Date(String(value)).getTime();
  return Number.isNaN(ms) ? undefined : ms;
}
