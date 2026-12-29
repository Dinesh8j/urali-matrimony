'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { age, Badge, db, Gallery, useUser } from '@/lib/core';
import Contact from './contact';
export default function Profile() {
  const me = useUser(), { id } = useParams<{ id: string }>(); const [p, setP] = useState<any>();
  useEffect(() => { if (me) db.from('profiles').select('*').eq('id', id).maybeSingle().then(r => setP(r.data)); }, [me, id]);
  if (p === undefined) return <p>Loading profile…</p>;
  if (!p) return <p>This profile is not available.</p>;
  const rows = [['Age', age(p.date_of_birth)], ['Height (cm)', p.height], ['Marital status', p.marital_status], ['Education', p.education], ['Occupation', p.occupation], ['Monthly income (₹)', p.income], ['District', p.district], ['Native place', p.native_place], ['Current location', p.current_location], ['Father', p.father], ['Mother', p.mother], ['Siblings', p.siblings], ['Family', p.family_details], ['Partner preferences', p.partner_preferences]];
  return <div className="grid gap-6 md:grid-cols-[18rem_1fr]"><Gallery paths={p.photos?.length ? p.photos : p.photo_path ? [p.photo_path] : []} name={p.full_name} />
    <div className="space-y-3"><h1>{p.full_name}</h1><Badge s={p.verification_status} />
      <dl className="panel">{rows.filter(r => r[1]).map(([k, v]) => <div key={k} className="grid grid-cols-2 border-b border-gold/30 py-2"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
      {me !== p.id && <div id="contact" className="panel border-gold"><h2>Contact number</h2><Contact profileId={p.id} /></div>}
    </div></div>;
}
