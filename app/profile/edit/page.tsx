'use client';
import { useEffect, useState } from 'react';
import { db, DISTRICTS, Field, MARITAL, useUser } from '@/lib/core';
const TEXT = [['full_name','Full name'],['education','Education'],['occupation','Occupation'],['native_place','Native place'],['current_location','Current location'],['father','Father’s details'],['mother','Mother’s details'],['siblings','Siblings'],['family_details','Family details'],['partner_preferences','Partner preferences']];
export default function Edit() {
  const id = useUser(); const [p, setP] = useState<any>(), [msg, setMsg] = useState('');
  useEffect(() => { if (id) db.from('profiles').select('*').eq('id', id).single().then(r => setP(r.data)); }, [id]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg('Saving…');
    const f = new FormData(e.currentTarget); const file = f.get('photo') as File; f.delete('photo');
    const row: any = Object.fromEntries(f);
    row.height = row.height ? Number(row.height) : null; row.income = row.income ? Number(row.income) : null;
    if (file.size) {
      const path = `${id}/${Date.now()}`;
      const up = await db.storage.from('photos').upload(path, file);
      if (up.error) return setMsg(up.error.message);
      row.photo_path = path;
    }
    const { error } = await db.from('profiles').update(row).eq('id', id!);
    if (!error && row.photo_path && p.photo_path) await db.storage.from('photos').remove([p.photo_path]);
    if (!error) setP({ ...p, ...row });
    setMsg(error?.message ?? 'Profile saved.');
  }
  if (!p) return <p>Loading your profile…</p>;
  return <form onSubmit={submit} className="panel mx-auto max-w-xl space-y-3"><h1>Edit profile</h1>
    <p className="text-sm">Members of the opposite gender can see everything here.</p>
    <label className="block text-sm">Photo (JPG, PNG or WebP, up to 2 MB)<input className="input" type="file" name="photo" accept="image/jpeg,image/png,image/webp" /></label>
    {TEXT.map(([k, l]) => <Field key={k} name={k} label={l} defaultValue={p[k] ?? ''} required={k === 'full_name'} />)}
    <Field label="District" name="district" options={DISTRICTS} defaultValue={p.district} required />
    <Field label="Marital status" name="marital_status" options={MARITAL} defaultValue={p.marital_status} required />
    <Field label="Height (cm)" name="height" type="number" min={120} max={220} defaultValue={p.height ?? ''} />
    <Field label="Monthly income (₹)" name="income" type="number" min={0} defaultValue={p.income ?? ''} />
    <button className="btn">Save profile</button><p role="status">{msg}</p>
  </form>;
}
