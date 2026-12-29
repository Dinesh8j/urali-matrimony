'use client';
import { useEffect, useState } from 'react';
import { db, DISTRICTS, Field, MARITAL, Photo, useUser } from '@/lib/core';
const TEXT = [['full_name','Full name'],['education','Education'],['occupation','Occupation'],['native_place','Native place'],['current_location','Current location'],['father','Father’s details'],['mother','Mother’s details'],['siblings','Siblings'],['family_details','Family details'],['partner_preferences','Partner preferences']];
export default function Edit() {
  const id = useUser(); const [p, setP] = useState<any>(), [keep, setKeep] = useState<string[]>([]), [msg, setMsg] = useState('');
  useEffect(() => { if (id) db.from('profiles').select('*').eq('id', id).single().then(r => { setP(r.data); setKeep(r.data?.photos?.length ? r.data.photos : r.data?.photo_path ? [r.data.photo_path] : []); }); }, [id]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setMsg('Saving…');
    const f = new FormData(form); const files = (f.getAll('photo') as File[]).filter(x => x.size); f.delete('photo');
    if (keep.length + files.length > 3) return setMsg('You can have 3 photos in total. Remove one first.');
    if (files.some(x => x.size > 2097152)) return setMsg('Each photo must be under 2 MB.');
    const row: any = Object.fromEntries(f);
    row.height = row.height ? Number(row.height) : null; row.income = row.income ? Number(row.income) : null;
    const added: string[] = [];
    for (const [n, file] of files.entries()) {
      const path = `${id}/${Date.now()}-${n}`;
      const up = await db.storage.from('photos').upload(path, file);
      if (up.error) return setMsg(up.error.message);
      added.push(path);
    }
    const photos = [...keep, ...added];
    row.photos = photos; row.photo_path = photos[0] ?? null;
    const { error } = await db.from('profiles').update(row).eq('id', id!);
    if (!error) {
      const gone = (p.photos?.length ? p.photos : p.photo_path ? [p.photo_path] : []).filter((x: string) => !photos.includes(x));
      if (gone.length) await db.storage.from('photos').remove(gone);
      setP({ ...p, ...row }); setKeep(photos); form.querySelector<HTMLInputElement>('input[type=file]')!.value = '';
    }
    setMsg(error?.message ?? 'Profile saved.');
  }
  if (!p) return <p>Loading your profile…</p>;
  return <form onSubmit={submit} className="panel mx-auto max-w-xl space-y-3"><h1>Edit profile</h1>
    <p className="text-sm">Members of the opposite gender can see everything here.</p>
    <div><p className="text-sm font-medium">Photos ({keep.length} of 3)</p>
      <div className="mt-2 grid grid-cols-3 gap-3">{keep.map(path => <div key={path} className="space-y-1 text-center"><Photo path={path} name={p.full_name} /><button type="button" className="text-sm underline" onClick={() => setKeep(keep.filter(x => x !== path))}>Remove</button></div>)}</div></div>
    {keep.length < 3 && <label className="block text-sm">Add photos (JPG, PNG or WebP, 2 MB each)<input className="input" type="file" name="photo" multiple accept="image/jpeg,image/png,image/webp" /></label>}
    {TEXT.map(([k, l]) => <Field key={k} name={k} label={l} defaultValue={p[k] ?? ''} required={k === 'full_name'} />)}
    <Field label="District" name="district" options={DISTRICTS} defaultValue={p.district} required />
    <Field label="Marital status" name="marital_status" options={MARITAL} defaultValue={p.marital_status} required />
    <Field label="Height (cm)" name="height" type="number" min={120} max={220} defaultValue={p.height ?? ''} />
    <Field label="Monthly income (₹)" name="income" type="number" min={0} defaultValue={p.income ?? ''} />
    <button className="btn">Save profile</button><p role="status">{msg}</p>
  </form>;
}
