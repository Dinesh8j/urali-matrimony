'use client';
import { useEffect, useState } from 'react';
import { db, useUser } from '@/lib/core';
export default function Payments() {
  const id = useUser(); const [rows, setRows] = useState<any[]>();
  useEffect(() => { if (id) db.from('payments').select('*, profiles(full_name)').eq('user_id', id).order('created_at', { ascending: false }).then(r => setRows(r.data ?? [])); }, [id]);
  if (!rows) return <p>Loading…</p>;
  return <div className="space-y-3"><h1>Payment history</h1>{!rows.length && <p>No payments yet.</p>}
    {rows.map(r => <div key={r.id} className="panel text-sm">{new Date(r.created_at).toLocaleString('en-IN')} · ₹{r.amount} · {[r.profiles].flat()[0]?.full_name ?? 'Profile'} · <b>{r.payment_status === 'paid' ? 'Paid' : 'Not completed'}</b>
      <br />Order {r.razorpay_order_id}{r.razorpay_payment_id && ` · Payment ${r.razorpay_payment_id}`}</div>)}</div>;
}
