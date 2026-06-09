import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { safeLog } from './safe-logger';

describe('safeLog', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs event name and sanitized data', () => {
    safeLog('sync_ok', { instanceId: 'inst-1' });
    expect(console.log).toHaveBeenCalledWith(
      '[hubspot-sync] sync_ok',
      JSON.stringify({ instanceId: 'inst-1' }),
    );
  });

  it('redacts email addresses in string values', () => {
    safeLog('form_push_ok', { email: 'user@example.com' });
    const payload = (console.log as ReturnType<typeof vi.fn>).mock.calls[0][1] as string;
    expect(payload).toContain('[REDACTED]');
    expect(payload).not.toContain('user@example.com');
  });

  it('redacts bearer tokens', () => {
    safeLog('debug', { header: 'Bearer secret-token-123' });
    const payload = (console.log as ReturnType<typeof vi.fn>).mock.calls[0][1] as string;
    expect(payload).toContain('[REDACTED]');
    expect(payload).not.toContain('secret-token-123');
  });

  it('leaves non-string values unchanged', () => {
    safeLog('sync_ok', { durationMs: 42 });
    expect(console.log).toHaveBeenCalledWith(
      '[hubspot-sync] sync_ok',
      JSON.stringify({ durationMs: 42 }),
    );
  });
});
