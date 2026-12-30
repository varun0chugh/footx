import { PRODUCTS, SIZES, RULES } from './catalogue.js';

export class BadOrder extends Error {}
const need = (ok, msg) => { if (!ok) throw new BadOrder(msg); };
const text = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max);

// Checks what the browser sent and works out the total here, so nobody can change a price.
export function buildOrder(body) {
  const items = Array.isArray(body && body.items) ? body.items : [];
  need(items.length > 0 && items.length <= 20, 'Your cart is empty.');
  const lines = items.map((i) => {
    const p = PRODUCTS.find((x) => x.id === i.id);
    need(p && p.finalDesign, 'One of the jerseys in your cart is no longer available.');
    need(SIZES.includes(i.size), 'Please choose a size for every jersey.');
    need(Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 50, 'Please check the quantity.');
    const printed = i.printed === true;
    const name = printed ? text(i.name, 50).toUpperCase() : '';
    const number = printed ? text(i.number, 5) : '';
    if (printed) {
      need(/^[A-Z .'-]+$/.test(name) && name.length <= RULES.nameMax, 'Please check the name to print.');
      need(/^\d{1,2}$/.test(number) && Number(number) <= RULES.numberMax, 'Please check the number to print.');
    }
    const unit = printed ? p.printed : p.plain;
    return { id: p.id, jersey: p.name, size: i.size, printed, name, number, qty: i.qty, unit, amount: unit * i.qty };
  });
  const c = (body && body.customer) || {};
  const customer = {
    name: text(c.name, 80), phone: text(c.phone, 10), email: text(c.email, 120), address: text(c.address, 400),
    city: text(c.city, 60), state: text(c.state, 60), pincode: text(c.pincode, 6)
  };
  need(customer.name && customer.address && customer.city && customer.state, 'Please fill in all delivery details.');
  need(/^[6-9]\d{9}$/.test(customer.phone), 'Please enter a 10-digit mobile number.');
  need(/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(customer.email), 'Please check your email address.');
  need(/^[1-9]\d{5}$/.test(customer.pincode), 'Please check your pincode.');
  return { id: newId(), created: new Date().toISOString(), lines, customer, total: lines.reduce((s, l) => s + l.amount, 0) };
}

function newId() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint8Array(10));
  return 'FX-' + Array.from(r, (b) => abc[b % abc.length]).join('');
}

const CASHFREE = { sandbox: 'https://sandbox.cashfree.com/pg', production: 'https://api.cashfree.com/pg' };
export const cashfreeMode = (env) => (env.CASHFREE_MODE === 'production' ? 'production' : 'sandbox');
export function cashfree(env, path, init) {
  return fetch(CASHFREE[cashfreeMode(env)] + path, {
    ...init,
    headers: { 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET, 'x-api-version': '2025-01-01', 'Content-Type': 'application/json', Accept: 'application/json' }
  });
}

export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
