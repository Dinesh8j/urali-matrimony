import { admin, hmac, json, rzp, same, settle, userFrom } from '@/lib/server';
export async function POST(req: Request) {
  const user = await userFrom(req);
  if (!user) return json({ error: 'Please log in.' }, 401);
  const { orderId, paymentId, signature } = await req.json().catch(() => ({}));
  if (![orderId, paymentId, signature].every(v => typeof v === 'string')) return json({ error: 'Invalid request.' }, 400);
  const { data: row } = await admin().from('payments').select('amount').eq('razorpay_order_id', orderId).eq('user_id', user.id).maybeSingle();
  if (!row) return json({ error: 'Unknown order.' }, 404);
  if (!same(hmac(`${orderId}|${paymentId}`, process.env.RAZORPAY_KEY_SECRET!), signature)) return json({ error: 'Signature mismatch.' }, 400);
  let p = await (await rzp(`/payments/${paymentId}`)).json();
  if (p.order_id !== orderId || p.amount !== row.amount * 100) return json({ error: 'Payment does not match the order.' }, 400);
  if (p.status === 'authorized') p = await (await rzp(`/payments/${paymentId}/capture`, { method: 'POST', body: JSON.stringify({ amount: p.amount, currency: 'INR' }) })).json();
  if (p.status !== 'captured') return json({ error: 'Payment not completed.' }, 402);
  const { error } = await settle(orderId, paymentId);
  return error ? json({ error: 'Payment received but unlock failed. Contact the helpline.' }, 500) : json({ ok: true });
}
