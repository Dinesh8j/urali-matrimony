'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge, db, useUser } from '@/lib/core';
const KEYS = ['height','marital_status','education','occupation','income','native_place','current_location','father','mother','siblings','family_details','partner_preferences','photo_path'];
export default function Dashboard() {
  const id = useUser(), router = useRouter(); const [p, setP] = useState<any>();
  useEffect(() => { if (id) db.from('profiles').select('*').eq('id', id).single().then(r => setP(r.data)); }, [id]);
  if (!p) return <p>Loading your dashboard…</p>;
  const done = Math.round(100 * KEYS.filter(k => p[k]).length / KEYS.length);
  return <div className="space-y-4"><h1>{p.full_name}</h1><Badge s={p.verification_status} />
    {p.verification_status === 'pending' && <p>Your profile is visible with a Pending Verification label until an admin checks it.</p>}
    <p>Profile {done}% complete</p><progress value={done} max={100} className="w-full max-w-sm" />
    <div className="flex flex-wrap gap-3"><Link className="btn" href={`/profile/${id}`}>My profile</Link><Link className="btn" href="/profile/edit">Edit profile</Link><Link className="btn" href="/browse">Browse matches</Link><Link className="btn" href="/contacts">Unlocked contacts</Link><Link className="btn" href="/payments">Payment history</Link>
      <button className="underline" onClick={async () => { await db.auth.signOut(); router.push('/'); }}>Log out</button></div>
  </div>;
}
