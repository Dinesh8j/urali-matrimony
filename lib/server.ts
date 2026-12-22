import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
export const admin = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
export async function userFrom(req: Request) {
  const t = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!t) return null;
  return (await admin().auth.getUser(t)).data.user;
}
export const rzp = (path: string, init: RequestInit = {}) => fetch('https://api.razorpay.com/v1' + path, { ...init, headers: { Authorization: 'Basic ' + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64'), 'Content-Type': 'application/json' } });
export const hmac = (data: string, secret: string) => crypto.createHmac('sha256', secret).update(data).digest('hex');
export const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const settle = (order: string, payment: string) => admin().rpc('finalize_payment', { p_order: order, p_payment: payment });
export const json = (body: object, status = 200) => Response.json(body, { status });
