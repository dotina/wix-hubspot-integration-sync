import type { APIRoute } from 'astro';
import { listWixFieldMetadata } from '../../../backend/wix/contacts';
import { requireUserInstance } from '../../../backend/wix/instance';

export const GET: APIRoute = async () => {
  try {
    await requireUserInstance();
    const fields = await listWixFieldMetadata();
    return new Response(JSON.stringify({ fields }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
};
