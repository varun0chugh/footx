// The cart's Pay button: check the order, save it, and open a Cashfree payment for it.
import { buildOrder, BadOrder, cashfree, cashfreeMode, json } from '../_lib/orders.js';

export async function onRequestPost({ request, env }) {
  let order;
  try { order = buildOrder(await request.json()); }
  catch (e) { return json({ error: e instanceof BadOrder ? e.message : 'Please check your order and try again.' }, 400); }
  const site = new URL(request.url).origin, c = order.customer;
  try {
    await env.ORDERS.put(order.id, JSON.stringify(order));
    const r = await cashfree(env, '/orders', {
      method: 'POST',
      body: JSON.stringify({
        order_id: order.id, order_amount: order.total, order_currency: 'INR',
        customer_details: { customer_id: order.id, customer_name: c.name, customer_email: c.email, customer_phone: c.phone },
        order_meta: { return_url: site + '/order.html?id={order_id}', notify_url: site + '/api/payment-webhook' }
      })
    });
    const d = await r.json();
    if (!r.ok || !d.payment_session_id) throw new Error('Cashfree ' + r.status + ' ' + JSON.stringify(d).slice(0, 300));
    return json({ id: order.id, session: d.payment_session_id, mode: cashfreeMode(env) });
  } catch (e) {
    console.error('checkout', order.id, e.message);
    return json({ error: 'Payment could not be opened. Please try again in a minute.' }, 502);
  }
}
