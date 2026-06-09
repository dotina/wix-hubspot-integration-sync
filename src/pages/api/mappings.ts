import type { APIRoute } from 'astro';
import {
  queryCollection,
  removeCollection,
  insertCollection,
} from '../../backend/wix/data-store';
import { requireUserInstance } from '../../backend/wix/instance';
import type { FieldMapping } from '../../backend/sync/types';
import { validateMappings } from '../../backend/sync/mapping-validation';

export const GET: APIRoute = async () => {
  try {
    const instanceId = await requireUserInstance();
    const mappings = await queryCollection<FieldMapping>('FieldMappings', { instanceId });
    return new Response(JSON.stringify({ mappings }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const instanceId = await requireUserInstance();
    const body = await request.json() as { mappings: FieldMapping[] };
    const error = validateMappings(body.mappings ?? []);
    if (error) {
      return new Response(JSON.stringify({ error }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const existing = await queryCollection<FieldMapping & { _id?: string }>('FieldMappings', {
      instanceId,
    });
    for (const row of existing) {
      if (row._id) await removeCollection('FieldMappings', row._id);
    }

    for (const m of body.mappings) {
      await insertCollection('FieldMappings', {
        instanceId,
        wixFieldKey: m.wixFieldKey,
        wixFieldLabel: m.wixFieldLabel ?? m.wixFieldKey,
        hubspotProperty: m.hubspotProperty,
        direction: m.direction,
        transform: m.transform ?? 'none',
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
};
