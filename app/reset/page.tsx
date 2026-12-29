'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { db, Field } from '@/lib/core';
export default function Reset() {
  const [msg, setMsg] = useState(''), [ready, setReady] = useState<boolean>(), [done, setDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => db.auth.getSession().then(r => setReady(!!r.data.session)), 800);
    const { data } = db.auth.onAuthStateChange((_e, s) => { if (s) setReady(true); });
    return () => { clearTimeout(t); data.subscription.unsubscribe(); };
  }, []);
  if (ready === undefined) return <p>Checking your reset link…</p>;
  if (!ready) return <div className="panel mx-auto max-w-md space-y-3"><h1>Link expired</h1><p>This reset link is invalid or has expired.</p><Link className="btn" href="/forgot">Send a new link</Link></div>;
  if (done) return <div className="panel mx-auto max-w-md space-y-3"><h1>Password updated</h1><Link className="btn" href="/dashboard">Go to dashboard</Link></div>;
  return <form className="panel mx-auto max-w-md space-y-3" onSubmit={async e => { e.preventDefault();
    const f = new FormData(e.currentTarget), p = String(f.get('password'));
    if (p !== f.get('again')) return setMsg('The two passwords do not match.');
    const { error } = await db.auth.updateUser({ password: p });
    if (error) setMsg(error.message); else setDone(true); }}>
    <h1>Set a new password</h1>
    <Field label="New password (8 or more characters)" name="password" type="password" required minLength={8} />
    <Field label="Type it again" name="again" type="password" required minLength={8} />
    <button className="btn">Save password</button><p role="alert">{msg}</p>
  </form>;
}
