'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { db, useUser } from '@/lib/core';
export default function Contacts() {
  const id = useUser(); const [rows, setRows] = useState<any[]>();
  useEffect(() => { if (id) db.from('contact_unlocks').select('profile_id, created_at, profiles(full_name, private_contacts(mobile))').order('created_at', { ascending: false }).then(r => setRows(r.data ?? [])); }, [id]);
  if (!rows) return <p>Loading…</p>;
  return <div className="space-y-3"><h1>My unlocked contacts</h1>{!rows.length && <p>You have not unlocked any contacts yet.</p>}
    {rows.map(r => { const p: any = [r.profiles].flat()[0], m = [p?.private_contacts].flat()[0]?.mobile;
      return <div key={r.profile_id} className="panel"><Link className="font-semibold underline" href={`/profile/${r.profile_id}`}>{p?.full_name ?? 'Profile no longer available'}</Link>{m && <> · <a href={`tel:${m}`}>{m}</a></>}</div>; })}</div>;
}
