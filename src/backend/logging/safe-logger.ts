const REDACT_PATTERNS = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  /Bearer\s+\S+/gi,
  /pat-[a-z0-9-]+/gi,
  /refresh_token["\s:=]+\S+/gi,
  /access_token["\s:=]+\S+/gi,
];

function redact(value: string): string {
  return REDACT_PATTERNS.reduce((acc, pattern) => acc.replace(pattern, '[REDACTED]'), value);
}

export function safeLog(event: string, data: Record<string, unknown> = {}): void {
  const sanitized = Object.fromEntries(
    Object.entries(data).map(([k, v]) => [
      k,
      typeof v === 'string' ? redact(v) : v,
    ]),
  );
  console.log(`[hubspot-sync] ${event}`, JSON.stringify(sanitized));
}
