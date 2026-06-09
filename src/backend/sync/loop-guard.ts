import { queryCollection } from '../wix/data-store';

const DEDUP_WINDOW_MS = 30_000;
const ECHO_WINDOW_MS = 5_000;

export async function shouldIgnoreInboundHubSpot(
  instanceId: string,
  properties: Record<string, string | null | undefined>,
): Promise<boolean> {
  if (properties.last_sync_source === 'wix_app') {
    const correlationId = properties.sync_correlation_id;
    if (correlationId) {
      const ledger = await queryCollection<{ createdAt: string; syncId: string }>('SyncLedger', {
        instanceId,
        syncId: correlationId,
      });
      if (ledger.length > 0) {
        const age = Date.now() - new Date(ledger[0].createdAt).getTime();
        if (age < ECHO_WINDOW_MS) return true;
      }
    }
  }
  return false;
}

export async function shouldIgnoreDuplicate(
  instanceId: string,
  payloadHash: string,
): Promise<boolean> {
  const ledger = await queryCollection<{ createdAt: string; payloadHash: string }>('SyncLedger', {
    instanceId,
    payloadHash,
  });
  if (!ledger.length) return false;
  const age = Date.now() - new Date(ledger[0].createdAt).getTime();
  return age < DEDUP_WINDOW_MS;
}

export async function recordLedgerEntry(
  instanceId: string,
  syncId: string,
  source: string,
  direction: string,
  payloadHash: string,
): Promise<void> {
  const { insertCollection } = await import('../wix/data-store');
  await insertCollection('SyncLedger', {
    instanceId,
    syncId,
    source,
    direction,
    payloadHash,
    createdAt: new Date().toISOString(),
  });
}
