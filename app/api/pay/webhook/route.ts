import { admin, hmac, json, same, settle } from '@/lib/server';
export async function POST(req: Request) {
  const raw = await req.text();
  if (!same(hmac(raw, process.env.RAZORPAY_WEBHOOK_SECRET!), req.headers.get('x-razorpay-signature') ?? '')) return json({ error: 'Bad signature' }, 400);
  const ev = JSON.parse(raw);
  if (['payment.captured', 'order.paid'].includes(ev.event)) {
    const p = ev.payload?.payment?.entity;
    const { data: row } = await admin().from('payments').select('amount').eq('razorpay_order_id', p?.order_id).maybeSingle();
    if (row && p.status === 'captured' && p.amount === row.amount * 100) {
      const { error } = await settle(p.order_id, p.id);
      if (error) return json({ error: 'retry' }, 500);
    }
  }
  return json({ ok: true });
}
