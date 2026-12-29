'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { db, Field } from '@/lib/core';
export default function Login() {
  const router = useRouter(); const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) setMsg(error.message); else router.push('/dashboard');
  }
  return <form onSubmit={submit} className="panel mx-auto max-w-md space-y-3"><h1>Log in</h1>
    <Field label="Email" name="email" type="email" required /><Field label="Password" name="password" type="password" required />
    <button className="btn">Log in</button><p role="alert">{msg}</p><Link href="/forgot" className="underline">Forgot password?</Link>
  </form>;
}
