// Order and email checks, with Cashfree and the email service replaced by stand-ins.  Run: node --test tests/orders.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { onRequestPost as checkout } from '../functions/api/checkout.js';
import { onRequestPost as webhook } from '../functions/api/payment-webhook.js';
import { onRequestGet as status } from '../functions/api/order.js';

const customer = { name: 'Asha <b>Rao</b>', phone: '9876543210', email: 'buyer@example.com', address: '12 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001' };
const items = [{ id: 'elite', size: 'L', printed: true, name: 'asha', number: '7', qty: 2 }, { id: 'goalkeeper', size: 'M', printed: false, name: 'x', number: '1', qty: 1 }];
function setup() {
  const kv = new Map(), calls = [];
  const env = { CASHFREE_APP_ID: 'app', CASHFREE_SECRET: 'secret', RESEND_API_KEY: 'key', EMAIL_FROM: 'FOOTX <orders@footx.in>', ORDER_EMAILS: 'owner@example.com, manager@example.com',
    ORDERS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
  const state = { emailOk: true };
  globalThis.fetch = async (url, init) => {
    const body = init.body ? JSON.parse(init.body) : null; calls.push({ url, body, headers: init.headers });
    if (url.includes('resend')) return new Response('{}', { status: state.emailOk ? 200 : 500 });
    if (init.method === 'POST') return Response.json({ payment_session_id: 'sess', order_id: body.order_id });
    return Response.json({ order_status: 'PAID' });
  };
  return { env, kv, calls, state, mails: () => calls.filter((c) => c.url.includes('resend')) };
}
const buy = (env, body) => checkout({ env, request: new Request('https://footx.in/api/checkout', { method: 'POST', body: JSON.stringify(body) }) });
function pay(env, id, amount, { secret = 'secret', type = 'PAYMENT_SUCCESS_WEBHOOK' } = {}) {
  const raw = JSON.stringify({ type, data: { order: { order_id: id, order_amount: amount, order_currency: 'INR' }, payment: { cf_payment_id: '99', payment_status: 'SUCCESS', payment_time: 't' } } }), ts = '1785401067911';
  return webhook({ env, request: new Request('https://footx.in/api/payment-webhook', { method: 'POST', body: raw, headers: { 'x-webhook-timestamp': ts, 'x-webhook-signature': createHmac('sha256', secret).update(ts + raw).digest('base64') } }) });
}

test('a paid order reaches both shop inboxes and the buyer, once', async () => {
  const t = setup(), r = await buy(t.env, { items, customer }), d = await r.json();
  assert.equal(r.status, 200); assert.equal(d.session, 'sess'); assert.equal(d.mode, 'sandbox');
  assert.equal(t.calls[0].body.order_amount, 799 * 2 + 799); // two printed Elite, one plain Goalkeeper
  assert.equal(t.mails().length, 0); // nothing is emailed before payment
  assert.equal((await pay(t.env, d.id, 2397)).status, 200);
  assert.equal((await pay(t.env, d.id, 2397)).status, 200); // Cashfree can repeat its message
  const [shop, buyer] = t.mails(); assert.equal(t.mails().length, 2);
  assert.deepEqual(shop.body.to, ['owner@example.com', 'manager@example.com']); assert.equal(shop.body.reply_to, 'buyer@example.com');
  assert.match(shop.body.subject, /3 jerseys, ₹2,397/); assert.match(shop.body.text, /Elite jersey, size L, qty 2, name ASHA, number 7/); assert.match(shop.body.text, /Goalkeeper jersey, size M, qty 1, plain/);
  assert.match(shop.body.text, /9876543210/); assert.ok(!shop.body.html.includes('<b>Rao')); assert.deepEqual(buyer.body.to, ['buyer@example.com']);
});
test('a forged or changed payment message is refused', async () => {
  const t = setup(), d = await (await buy(t.env, { items, customer })).json();
  assert.equal((await pay(t.env, d.id, 2397, { secret: 'wrong' })).status, 401);
  assert.equal((await pay(t.env, d.id, 1)).status, 400);
  assert.equal((await pay(t.env, d.id, 2397, { type: 'PAYMENT_FAILED_WEBHOOK' })).status, 200);
  assert.equal(t.mails().length, 0);
});
test('a failed email is tried again', async () => {
  const t = setup(), d = await (await buy(t.env, { items, customer })).json();
  t.state.emailOk = false; assert.equal((await pay(t.env, d.id, 2397)).status, 500);
  t.state.emailOk = true; assert.equal((await pay(t.env, d.id, 2397)).status, 200);
  assert.equal(t.mails().length, 3);
});
test('bad carts are refused', async () => {
  const t = setup();
  for (const [i, c] of [[[], {}], [[{ ...items[0], id: 'master' }], {}], [[{ ...items[0], size: 'XXS' }], {}], [[{ ...items[0], qty: 0 }], {}], [[{ ...items[0], qty: 1.5 }], {}], [[{ ...items[0], name: '' }], {}], [[{ ...items[0], number: '100' }], {}], [items, { phone: '123' }], [items, { email: 'a@b.c,d@e.f' }], [items, { pincode: '0' }], [items, { address: '' }]])
    assert.equal((await buy(t.env, { items: i, customer: { ...customer, ...c } })).status, 400, JSON.stringify([i, c]));
  assert.equal(t.calls.length, 0);
});
test('order status', async () => {
  const t = setup(), ask = (id) => status({ env: t.env, request: new Request('https://footx.in/api/order?id=' + id) });
  assert.deepEqual(await (await ask('FX-ABCDEFGHJK')).json(), { status: 'PAID' }); assert.equal((await ask('../x')).status, 404);
});
