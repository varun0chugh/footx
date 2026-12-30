const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
const CELL = 'padding:10px 12px 10px 0;border-bottom:1px solid #e3e3e3;text-align:left;vertical-align:top';

const itemText = (l) => `${l.jersey} jersey, size ${l.size}, qty ${l.qty}, ` + (l.printed ? `name ${l.name}, number ${l.number}` : 'plain (no name or number)');
function table(order) {
  const head = ['Jersey', 'Size', 'Name', 'Number', 'Qty', 'Amount'].map((h) => `<th style="${CELL};font-size:12px;color:#666">${h}</th>`).join('');
  const rows = order.lines.map((l) => '<tr>' + [l.jersey, l.size, l.printed ? l.name : 'Plain', l.printed ? l.number : '-', l.qty, inr(l.amount)]
    .map((v) => `<td style="${CELL};font-weight:600">${esc(v)}</td>`).join('') + '</tr>').join('');
  return `<table style="border-collapse:collapse;width:100%"><tr>${head}</tr>${rows}</table><p style="font-size:18px"><b>Total ${inr(order.total)}</b></p>`;
}
const shell = (body) => `<div style="font:15px/1.55 Arial,sans-serif;color:#111;max-width:620px;margin:0 auto;padding:20px">${body}</div>`;
const address = (c) => [c.name, c.address, `${c.city}, ${c.state} ${c.pincode}`, 'India'];

// To the shop: everything the vendor needs to print and send the order.
export function shopEmail(order, payment) {
  const c = order.customer, n = order.lines.reduce((s, l) => s + l.qty, 0);
  return {
    subject: `New order ${order.id}: ${n} jersey${n > 1 ? 's' : ''}, ${inr(order.total)}`,
    html: shell(`<h2 style="margin:0 0 4px">New paid order</h2><p style="margin:0 0 18px;color:#555">${esc(order.id)} · Cashfree payment ${esc(payment.id)}</p>${table(order)}
<h3>Deliver to</h3><p>${address(c).map(esc).join('<br>')}<br>Phone ${esc(c.phone)}<br>${esc(c.email)}</p><p style="color:#555">Reply to this email to write to the buyer.</p>`),
    text: ['New paid order ' + order.id, 'Cashfree payment ' + payment.id, '', ...order.lines.map(itemText), 'Total ' + inr(order.total), '', 'Deliver to', ...address(c), 'Phone ' + c.phone, c.email].join('\n')
  };
}

// To the buyer: receipt.
export function buyerEmail(order, contact) {
  return {
    subject: `Your FOOTX order ${order.id}`,
    html: shell(`<h2 style="margin:0 0 4px">Order confirmed</h2><p style="margin:0 0 18px;color:#555">${esc(order.id)}</p>${table(order)}
<h3>Delivery</h3><p>${address(order.customer).map(esc).join('<br>')}</p><p>Your jersey is made to order and arrives in 6 to 8 days. We will email you the courier and tracking number once it ships.</p><p>Because it is printed for you, it cannot be cancelled, returned, refunded or exchanged. If it arrives damaged or misprinted, write to us within 7 days of delivery and we replace it free.</p><p>Something wrong? Write to ${esc(contact)} with your order number.</p>`),
    text: ['Order confirmed ' + order.id, '', ...order.lines.map(itemText), 'Total ' + inr(order.total), '', 'Delivery to', ...address(order.customer), '', 'Your jersey is made to order and arrives in 6 to 8 days.', 'It cannot be cancelled, returned, refunded or exchanged. If it arrives damaged or misprinted, write to us within 7 days of delivery and we replace it free.', 'Questions: ' + contact].join('\n')
  };
}

// The key stops the same email going out twice if Cashfree repeats its message.
export async function send(env, key, to, replyTo, mail) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: env.EMAIL_FROM, to, reply_to: replyTo, ...mail })
  });
  if (!r.ok) throw new Error('Email not accepted: ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
