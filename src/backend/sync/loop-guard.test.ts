import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  shouldIgnoreDuplicate,
  shouldIgnoreInboundHubSpot,
  recordLedgerEntry,
} from './loop-guard';

vi.mock('../wix/data-store', () => ({
  queryCollection: vi.fn(),
  insertCollection: vi.fn(),
}));

import { queryCollection, insertCollection } from '../wix/data-store';

const mockedQuery = vi.mocked(queryCollection);
const mockedInsert = vi.mocked(insertCollection);

describe('shouldIgnoreDuplicate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns false when no ledger entry exists', async () => {
    mockedQuery.mockResolvedValue([]);
    await expect(shouldIgnoreDuplicate('inst-1', 'hash-1')).resolves.toBe(false);
  });

  it('returns true when duplicate hash is within dedup window', async () => {
    mockedQuery.mockResolvedValue([
      { createdAt: new Date().toISOString(), payloadHash: 'hash-1' },
    ]);
    await expect(shouldIgnoreDuplicate('inst-1', 'hash-1')).resolves.toBe(true);
  });

  it('returns false when duplicate hash is outside dedup window', async () => {
    mockedQuery.mockResolvedValue([
      { createdAt: new Date(Date.now() - 60_000).toISOString(), payloadHash: 'hash-1' },
    ]);
    await expect(shouldIgnoreDuplicate('inst-1', 'hash-1')).resolves.toBe(false);
  });
});

describe('shouldIgnoreInboundHubSpot', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns false when last_sync_source is not wix_app', async () => {
    await expect(
      shouldIgnoreInboundHubSpot('inst-1', { last_sync_source: 'hubspot' }),
    ).resolves.toBe(false);
  });

  it('returns false when correlation id is missing', async () => {
    await expect(
      shouldIgnoreInboundHubSpot('inst-1', { last_sync_source: 'wix_app' }),
    ).resolves.toBe(false);
  });

  it('returns true when echo from wix_app is within echo window', async () => {
    mockedQuery.mockResolvedValue([
      { createdAt: new Date().toISOString(), syncId: 'corr-1' },
    ]);
    await expect(
      shouldIgnoreInboundHubSpot('inst-1', {
        last_sync_source: 'wix_app',
        sync_correlation_id: 'corr-1',
      }),
    ).resolves.toBe(true);
  });

  it('returns false when echo ledger entry is stale', async () => {
    mockedQuery.mockResolvedValue([
      { createdAt: new Date(Date.now() - 10_000).toISOString(), syncId: 'corr-1' },
    ]);
    await expect(
      shouldIgnoreInboundHubSpot('inst-1', {
        last_sync_source: 'wix_app',
        sync_correlation_id: 'corr-1',
      }),
    ).resolves.toBe(false);
  });
});

describe('recordLedgerEntry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('inserts a ledger row with sync metadata', async () => {
    mockedInsert.mockResolvedValue(undefined);
    await recordLedgerEntry('inst-1', 'sync-1', 'wix', 'wix_to_hubspot', 'hash-abc');
    expect(mockedInsert).toHaveBeenCalledWith(
      'SyncLedger',
      expect.objectContaining({
        instanceId: 'inst-1',
        syncId: 'sync-1',
        source: 'wix',
        direction: 'wix_to_hubspot',
        payloadHash: 'hash-abc',
        createdAt: expect.any(String),
      }),
    );
  });
});
