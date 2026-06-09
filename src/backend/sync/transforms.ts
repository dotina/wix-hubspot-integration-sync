import type { FieldTransform } from './types';

export function applyTransform(value: unknown, transform: FieldTransform): string {
  const str = value == null ? '' : String(value);
  switch (transform) {
    case 'trim':
      return str.trim();
    case 'lowercase':
      return str.trim().toLowerCase();
    default:
      return str;
  }
}

export function hashPayload(payload: Record<string, string>): string {
  const sorted = Object.keys(payload).sort().map((k) => `${k}=${payload[k]}`).join('|');
  let hash = 0;
  for (let i = 0; i < sorted.length; i++) {
    hash = (hash << 5) - hash + sorted.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
}
