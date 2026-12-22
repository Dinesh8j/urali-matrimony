'use client';
import { useCallback, useEffect, useState } from 'react';
import { db, useSettings } from '@/lib/core';
export default function Contact({ profileId }: { profileId: string }) {
  const s = useSettings(); const [mobile, setMobile] = useState<string>(), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => { const r = await db.from('private_contacts').select('mobile').eq('user_id', profileId).maybeSingle(); setMobile(r.data?.mobile); }, [profileId]);
  useEffect(() => { refresh(); }, [refresh]);
  async function post(url: string, body: object) {
    const token = (await db.auth.getSession()).data.session?.access_token;
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
    return { ok: r.ok, data: await r.json() };
  }
  async function pay() {
    if (!s || !confirm(`Pay ₹${s.contact_price} once to unlock this member’s mobile number permanently?`)) return;
    setBusy(true); setMsg('');
    const o = await post('/api/pay/order', { profileId });
    if (!o.ok) { setBusy(false); return setMsg(o.data.error); }
    if (o.data.unlocked) { setBusy(false); return refresh(); }
    if (!(window as any).Razorpay) await new Promise(res => { const t = document.createElement('script'); t.src = 'https://checkout.razorpay.com/v1/checkout.js'; t.onload = res; document.body.append(t); });
    new (window as any).Razorpay({
      key: o.data.keyId, order_id: o.data.orderId, amount: o.data.amount, currency: 'INR', name: 'Urali Gounder Matrimony', description: 'Contact number access',
      handler: async (r: any) => {
        const v = await post('/api/pay/verify', { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        setMsg(v.ok ? '' : v.data.error); setBusy(false); refresh();
      },
      modal: { ondismiss: () => { setBusy(false); setMsg('Payment not completed. You have not been charged unless your bank says otherwise.'); } },
    }).open();
  }
  if (mobile) return <p>Contact number: <a className="font-semibold underline" href={`tel:${mobile}`}>{mobile}</a></p>;
  return <div className="space-y-2"><p>Contact number: **********</p>
    <button className="btn btn-gold" disabled={busy || !s} onClick={pay}>View contact – ₹{s?.contact_price ?? '…'}</button><p role="alert">{msg}</p></div>;
}
