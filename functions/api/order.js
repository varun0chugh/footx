// The page after payment asks here whether the order was paid. It returns the status only, no personal details.
import { cashfree, json } from '../_lib/orders.js';

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^FX-[A-Z0-9]{10}$/.test(id)) return json({ status: 'UNKNOWN' }, 404);
  const r = await cashfree(env, '/orders/' + id);
  if (!r.ok) return json({ status: 'UNKNOWN' }, r.status === 404 ? 404 : 502);
  return json({ status: (await r.json()).order_status });
}
