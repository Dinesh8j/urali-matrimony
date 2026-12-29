import crypto from 'crypto';
import { admin, json, rzp, userFrom } from '@/lib/server';
export async function POST(req: Request) {
  const user = await userFrom(req);
  if (!user) return json({ error: 'Please log in.' }, 401);
  const { profileId } = await req.json().catch(() => ({}));
  if (typeof profileId !== 'string' || !/^[0-9a-f-]{36}$/.test(profileId) || profileId === user.id) return json({ error: 'Invalid profile.' }, 400);
  const db = admin();
  const [me, target, price, unlock] = await Promise.all([
    db.from('profiles').select('gender,verification_status').eq('id', user.id).maybeSingle(),
    db.from('profiles').select('gender,verification_status').eq('id', profileId).maybeSingle(),
    db.from('settings').select('contact_price').single(),
    db.from('contact_unlocks').select('id').eq('buyer_user_id', user.id).eq('profile_id', profileId).maybeSingle()]);
  const live = ['pending', 'verified'];
  if (!me.data || !target.data || !live.includes(me.data.verification_status) || !live.includes(target.data.verification_status) || me.data.gender === target.data.gender) return json({ error: 'This contact is not available.' }, 403);
  if (unlock.data) return json({ unlocked: true });
  const rupees = price.data!.contact_price;
  if (rupees === 0) return json({ unlocked: true });
  const res = await rzp('/orders', { method: 'POST', body: JSON.stringify({ amount: rupees * 100, currency: 'INR', receipt: crypto.randomUUID().replace(/-/g, '').slice(0, 30), notes: { user_id: user.id, profile_id: profileId } }) });
  if (!res.ok) return json({ error: 'Payment service is unavailable. Try again.' }, 502);
  const order = await res.json();
  const ins = await db.from('payments').insert({ user_id: user.id, profile_id: profileId, razorpay_order_id: order.id, amount: rupees });
  if (ins.error) return json({ error: 'Could not start payment.' }, 500);
  return json({ orderId: order.id, keyId: process.env.RAZORPAY_KEY_ID, amount: rupees * 100 });
}
