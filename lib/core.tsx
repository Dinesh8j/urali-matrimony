'use client';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export const DISTRICTS = 'Ariyalur,Chengalpattu,Chennai,Coimbatore,Cuddalore,Dharmapuri,Dindigul,Erode,Kallakurichi,Kancheepuram,Kanniyakumari,Karur,Krishnagiri,Madurai,Mayiladuthurai,Nagapattinam,Namakkal,Nilgiris,Perambalur,Pudukkottai,Ramanathapuram,Ranipet,Salem,Sivaganga,Tenkasi,Thanjavur,Theni,Thoothukudi,Tiruchirappalli,Tirunelveli,Tirupathur,Tiruppur,Tiruvallur,Tiruvannamalai,Tiruvarur,Vellore,Viluppuram,Virudhunagar,Outside Tamil Nadu'.split(',');
export const MARITAL = ['Never married', 'Divorced', 'Widowed'];
export const age = (d: string) => { const b = new Date(d), n = new Date(); return n.getFullYear() - b.getFullYear() - (n < new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0); };

export function useUser() {
  const router = useRouter();
  const [id, setId] = useState<string>();
  useEffect(() => { db.auth.getSession().then(({ data }) => data.session ? setId(data.session.user.id) : router.replace('/login')); }, [router]);
  return id;
}

export function Field({ label, name, options, ...p }: { label: string; name: string; options?: string[] } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block text-sm font-medium">{label}
    {options
      ? <select name={name} className="input" required={p.required} defaultValue={p.defaultValue}><option value="">Select</option>{options.map(o => <option key={o}>{o}</option>)}</select>
      : <input name={name} className="input" {...p} />}
  </label>;
}

export const Badge = ({ s }: { s: string }) => <span className={`rounded px-2 py-0.5 text-xs font-semibold ${s === 'verified' ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>{s === 'verified' ? 'Verified' : s === 'pending' ? 'Pending Verification' : s}</span>;

export function Photo({ path, name }: { path?: string; name: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => { if (path) db.storage.from('photos').createSignedUrl(path, 3600).then(r => setUrl(r.data?.signedUrl)); }, [path]);
  return url ? <img src={url} alt={name} className="aspect-[4/5] w-full rounded-t-full object-cover" />
    : <div className="grid aspect-[4/5] w-full place-items-center rounded-t-full bg-[#efe3cc] text-5xl text-maroon">{name[0]}</div>;
}

export type Settings = { contact_price: number; helpline: string; instagram: string };
export function useSettings() {
  const [s, setS] = useState<Settings>();
  useEffect(() => { db.from('settings').select('contact_price,helpline,instagram').single().then(r => setS(r.data ?? undefined)); }, []);
  return s;
}
