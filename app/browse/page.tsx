'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { age, Badge, db, DISTRICTS, Field, MARITAL, Photo, priceText, useSettings, useUser } from '@/lib/core';
const SIZE = 12;
const dobFor = (years: number) => { const d = new Date(); d.setFullYear(d.getFullYear() - years); return d.toISOString().slice(0, 10); };
export default function Browse() {
  const id = useUser(), settings = useSettings(); const [rows, setRows] = useState<any[]>([]), [f, setF] = useState<Record<string, string>>({}), [more, setMore] = useState(false), [msg, setMsg] = useState('Loading…');
  const load = useCallback(async (from: number) => {
    let q = db.from('profiles').select('*').neq('id', id!).order('created_at', { ascending: false }).order('id').range(from, from + SIZE - 1);
    if (f.min) q = q.lte('date_of_birth', dobFor(+f.min));
    if (f.max) q = q.gt('date_of_birth', dobFor(+f.max + 1));
    if (f.hmin) q = q.gte('height', +f.hmin);
    if (f.hmax) q = q.lte('height', +f.hmax);
    for (const k of ['district', 'marital_status']) if (f[k]) q = q.eq(k, f[k]);
    for (const k of ['education', 'occupation']) if (f[k]) q = q.ilike(k, `%${f[k]}%`);
    if (f.status) q = q.eq('verification_status', f.status.toLowerCase());
    const { data, error } = await q;
    if (error) return setMsg(error.message);
    setRows(r => from ? [...r, ...data] : data); setMore(data.length === SIZE);
    setMsg(!from && !data.length ? 'No profiles match. Try removing a filter.' : '');
  }, [id, f]);
  useEffect(() => { if (id) load(0); }, [id, load]);
  return <div className="space-y-5"><h1>Browse profiles</h1>
    <form className="grid grid-cols-2 gap-3 md:grid-cols-5" onSubmit={e => { e.preventDefault(); setF(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>); }}>
      <Field label="Min age" name="min" type="number" /><Field label="Max age" name="max" type="number" />
      <Field label="Min height (cm)" name="hmin" type="number" /><Field label="Max height (cm)" name="hmax" type="number" />
      <Field label="District" name="district" options={DISTRICTS} /><Field label="Education" name="education" /><Field label="Occupation" name="occupation" />
      <Field label="Marital status" name="marital_status" options={MARITAL} /><Field label="Verification" name="status" options={['Verified', 'Pending']} />
      <button className="btn self-end">Search</button>
    </form>
    <p role="status">{msg}</p>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{rows.map(p => <article key={p.id} className="space-y-1">
      <Photo path={p.photo_path} name={p.full_name} /><h2>{p.full_name}, {age(p.date_of_birth)}</h2>
      <p className="text-sm">{[p.height && `${p.height} cm`, p.education, p.occupation, p.district].filter(Boolean).join(', ')}</p>
      <Badge s={p.verification_status} /><div className="mt-2 grid gap-2 px-2"><Link href={`/profile/${p.id}`} className="btn text-sm">View profile</Link><Link href={`/profile/${p.id}#contact`} className="btn btn-gold text-sm">View contact{settings ? ` – ${priceText(settings.contact_price)}` : ''}</Link></div>
    </article>)}</div>
    {more && <button className="btn" onClick={() => load(rows.length)}>Load more</button>}
  </div>;
}
