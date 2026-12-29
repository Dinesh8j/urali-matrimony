'use client';
import { useCallback, useEffect, useState } from 'react';
import { db, priceText, useSettings } from '@/lib/core';
export default function Contact({ profileId }: { profileId: string }) {
  const s = useSettings(); const [mobile, setMobile] = useState<string>(), [loaded, setLoaded] = useState(false), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => { const r = await db.from('private_contacts').select('mobile').eq('user_id', profileId).maybeSingle(); setMobile(r.data?.mobile); setLoaded(true); }, [profileId]);
  useEffect(() => { refresh(); }, [refresh]);
  async function post(url: string, body: object) {
    try {
      const token = (await db.auth.getSession()).data.session?.access_token;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      return { ok: r.ok, data: await r.json().catch(() => ({ error: 'Payment service is not set up yet.' })) };
    } catch { return { ok: false, data: { error: 'Network problem. Please try again.' } }; }
  }
  async function pay() {
    if (!s || !confirm(`Pay ₹${s.contact_price} once to unlock this member’s mobile number permanently?`)) return;
    setBusy(true); setMsg('');
    const o = await post('/api/pay/order', { profileId });
    if (!o.ok) { setBusy(false); return setMsg(o.data.error ?? 'Could not start payment.'); }
    if (o.data.unlocked) { setBusy(false); return refresh(); }
    if (!(window as any).Razorpay) {
      const ok = await new Promise<boolean>(res => { const t = document.createElement('script'); t.src = 'https://checkout.razorpay.com/v1/checkout.js'; t.onload = () => res(true); t.onerror = () => res(false); document.body.append(t); });
      if (!ok) { setBusy(false); return setMsg('Could not load the payment window. Check your connection.'); }
    }
    new (window as any).Razorpay({
      key: o.data.keyId, order_id: o.data.orderId, amount: o.data.amount, currency: 'INR', name: 'Urali Gounder Matrimony', description: 'Contact number access', theme: { color: '#6e1630' },
      handler: async (r: any) => {
        const v = await post('/api/pay/verify', { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        setMsg(v.ok ? '' : v.data.error); setBusy(false); refresh();
      },
      modal: { ondismiss: () => { setBusy(false); setMsg('Payment not completed.'); } },
    }).open();
  }
  if (mobile) return <a className="btn block !bg-green-800 text-xl tracking-wide" href={`tel:${mobile}`}>📞 {mobile}</a>;
  if (s?.contact_price === 0) return <p>{loaded ? 'Contact number is not available for this profile.' : 'Loading contact…'}</p>;
  return <div className="space-y-2"><p className="text-2xl tracking-widest">••••••••••</p>
    <button className="btn btn-gold w-full !py-3 text-lg" disabled={busy || !s} onClick={pay}>{busy ? 'Please wait…' : `🔒 View contact – ${priceText(s?.contact_price)}`}</button>
    <p className="text-sm">One-time payment. Unlocked permanently for your account.</p><p role="alert" className="text-red-800">{msg}</p></div>;
}
