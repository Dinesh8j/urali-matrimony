'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { db, Field } from '@/lib/core';
export default function AdminLogin() {
  const router = useRouter(); const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) return setMsg(error.message);
    const { data } = await db.rpc('is_admin');
    if (data) router.push('/admin'); else { await db.auth.signOut(); setMsg('This account is not an admin.'); }
  }
  return <form onSubmit={submit} className="panel mx-auto max-w-md space-y-3"><h1>Admin login</h1>
    <Field label="Email" name="email" type="email" required /><Field label="Password" name="password" type="password" required />
    <button className="btn">Log in</button><p role="alert">{msg}</p>
  </form>;
}
