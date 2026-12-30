// Cashfree calls this when a payment succeeds. It emails the order to everyone in ORDER_EMAILS, then a receipt to the buyer.
import { shopEmail, buyerEmail, send } from '../_lib/email.js';

async function signed(request, raw, secret) {
  const sig = request.headers.get('x-webhook-signature'), ts = request.headers.get('x-webhook-timestamp');
  if (!sig || !ts || !secret) return false;
  const enc = new TextEncoder();
  let bytes; try { bytes = Uint8Array.from(atob(sig), (c) => c.charCodeAt(0)); } catch (e) { return false; }
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, bytes, enc.encode(ts + raw));
}

export async function onRequestPost({ request, env }) {
  const raw = await request.text();
  if (!(await signed(request, raw, env.CASHFREE_SECRET))) return new Response('Bad signature', { status: 401 });
  const event = JSON.parse(raw), d = event.data || {};
  if (event.type !== 'PAYMENT_SUCCESS_WEBHOOK' || !d.order || !d.payment || d.payment.payment_status !== 'SUCCESS') return new Response('Ignored');

  const id = d.order.order_id, saved = await env.ORDERS.get(id);
  if (!saved) return new Response('Not an order from this site');
  const order = JSON.parse(saved);
  if (Number(d.order.order_amount) !== order.total || d.order.order_currency !== 'INR') { console.error('amount mismatch', id); return new Response('Amount mismatch', { status: 400 }); }

  const shop = String(env.ORDER_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
  try {
    if (!order.shopEmailed) {
      if (!shop.length) throw new Error('ORDER_EMAILS is empty');
      await send(env, id + '-shop', shop, order.customer.email, shopEmail(order, { id: d.payment.cf_payment_id }));
      order.paid = d.payment.payment_time; order.payment = String(d.payment.cf_payment_id); order.shopEmailed = true;
      await env.ORDERS.put(id, JSON.stringify(order));
    }
    if (!order.buyerEmailed) {
      await send(env, id + '-buyer', [order.customer.email], shop[0], buyerEmail(order, shop[0]));
      order.buyerEmailed = true; await env.ORDERS.put(id, JSON.stringify(order));
    }
  } catch (e) {
    console.error('webhook', id, e.message);
    return new Response('Email failed, please retry', { status: 500 }); // Cashfree sends it again later
  }
  return new Response('OK');
}
