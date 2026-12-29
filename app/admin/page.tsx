'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Badge, db, Field, useSettings } from '@/lib/core';
const STATUSES = ['pending', 'verified', 'rejected', 'suspended'];
export default function Admin() {
  const router = useRouter(), settings = useSettings();
  const [st, setSt] = useState<Record<string, number>>({}), [pays, setPays] = useState<any[]>([]), [ok, setOk] = useState(false), [rows, setRows] = useState<any[]>([]), [status, setStatus] = useState('pending'), [search, setSearch] = useState(''), [msg, setMsg] = useState('');
  useEffect(() => { db.rpc('is_admin').then(r => r.data ? setOk(true) : router.replace('/admin/login')); }, [router]);
  const load = useCallback(async () => {
    const { data, error } = await db.from('profiles').select('*, private_contacts(mobile)').order('created_at', { ascending: false }).limit(1000);
    if (error) setMsg(error.message); else setRows(data);
    const c = (f?: (q: any) => any) => { const q = db.from('profiles').select('*', { count: 'exact', head: true }); return Promise.resolve(f ? f(q) : q).then((r: any) => r.count ?? 0); };
    const week = new Date(Date.now() - 7 * 864e5).toISOString();
    const [total, male, female, pending, verified, rejected, suspended, recent] = await Promise.all([c(), c(q => q.eq('gender', 'Male')), c(q => q.eq('gender', 'Female')),
      ...STATUSES.map(x => c(q => q.eq('verification_status', x))), c(q => q.gte('created_at', week))]);
    setSt({ total, male, female, pending, verified, rejected, suspended, recent });
    const p = await db.from('payments').select('amount').eq('payment_status', 'paid'); setPays(p.data ?? []);
  }, []);
  useEffect(() => { if (ok) load(); }, [ok, load]);
  if (!ok) return <p>Checking access…</p>;
  const mobile = (p: any): string => [p.private_contacts].flat()[0]?.mobile ?? '';
  const q = search.toLowerCase();
  const shown = rows.filter(p => q ? p.full_name.toLowerCase().includes(q) || mobile(p).includes(q) : p.verification_status === status);
  async function act(p: any, action: string) {
    if (action === 'delete' && !confirm(`Delete ${p.full_name} permanently?`)) return;
    const { error } = await db.rpc('admin_action', { target: p.id, act: action });
    setMsg(error?.message ?? 'Updated.'); load();
  }
  async function view(path: string) {
    const { data } = await db.storage.from('photos').createSignedUrl(path, 300);
    if (data) location.assign(data.signedUrl);
  }
  return <div className="space-y-6"><h1>Admin dashboard</h1>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{([['Total registered', st.total], ['Male', st.male], ['Female', st.female], ['New this week', st.recent],
      ['Pending verification', st.pending], ['Verified', st.verified], ['Rejected', st.rejected], ['Suspended', st.suspended],
      ['Contact purchases', pays.length], ['Revenue (₹)', pays.reduce((t, p) => t + p.amount, 0)]] as [string, number | undefined][]).map(([l, v]) =>
      <div key={l} className="panel text-center"><p className="text-3xl font-bold text-maroon">{v ?? '…'}</p><p className="text-sm">{l}</p></div>)}</div>
    {settings && <form className="panel grid gap-3 md:grid-cols-4" onSubmit={async e => {
      e.preventDefault(); const f = new FormData(e.currentTarget);
      const { error } = await db.from('settings').update({ contact_price: Number(f.get('price')), helpline: String(f.get('helpline')).trim(), instagram: String(f.get('instagram')).trim().replace('@', '') }).eq('id', 1);
      setMsg(error?.message ?? 'Settings saved. Reload to see the footer change.');
    }}>
      <Field label="Contact price (₹, 0 = free)" name="price" type="number" min={0} max={10000} required defaultValue={settings.contact_price} />
      <Field label="Helpline number" name="helpline" pattern="[0-9+ ]{0,20}" defaultValue={settings.helpline} />
      <Field label="Instagram username" name="instagram" defaultValue={settings.instagram} />
      <button className="btn self-end">Save settings</button>
    </form>}
    <p role="status">{msg}</p>
    <div className="flex flex-wrap gap-2">{STATUSES.map(s => <button key={s} className={`btn ${s === status ? 'btn-gold' : ''}`} onClick={() => { setStatus(s); setSearch(''); }}>{s} ({st[s] ?? 0})</button>)}
      <input className="input max-w-xs" placeholder="Search name or mobile" value={search} onChange={e => setSearch(e.target.value)} /></div>
    {!shown.length && <p>No profiles here.</p>}
    {shown.map(p => <div key={p.id} className="panel flex flex-wrap items-center gap-3">
      <div className="mr-auto"><Link className="font-semibold underline" href={`/profile/${p.id}`}>{p.full_name}</Link> <Badge s={p.verification_status} /><p className="text-sm">{p.gender}, {p.district}, {mobile(p)}</p></div>
      {p.photo_path && <button className="underline" onClick={() => view(p.photo_path)}>Photo</button>}
      {[['verified', 'Approve'], ['rejected', 'Reject'], ['suspended', 'Suspend'], ['delete', 'Delete']].filter(([a]) => a !== p.verification_status).map(([a, l]) => <button key={a} className="underline" onClick={() => act(p, a)}>{l}</button>)}
    </div>)}
  </div>;
}
