'use client';
import Link from 'next/link';
import { useState } from 'react';
import { db, DISTRICTS, Field } from '@/lib/core';
export default function Register() {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const { email, password, terms, ...meta } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const { data, error } = await db.auth.signUp({ email, password, options: { data: meta } });
    setBusy(false);
    if (error) setMsg(error.message.includes('Database error') ? 'Could not register. This mobile number may already be in use, or the age is below 18 (women) or 21 (men).' : error.message);
    else if (data.user?.identities?.length === 0) setMsg('This email is already registered. Please log in.');
    else setMsg(data.session ? 'Registered. Open your dashboard to complete your profile.' : 'Check your email to confirm your account, then log in.');
  }
  return <form onSubmit={submit} className="mx-auto max-w-md space-y-3"><h1>Register free</h1>
    <Field label="Full name" name="full_name" required minLength={2} />
    <Field label="Gender" name="gender" options={['Male', 'Female']} required />
    <Field label="Date of birth" name="dob" type="date" required />
    <Field label="Mobile number (10 digits)" name="mobile" required pattern="[6-9][0-9]{9}" inputMode="numeric" />
    <Field label="Email" name="email" type="email" required />
    <Field label="Password (8 or more characters)" name="password" type="password" required minLength={8} />
    <Field label="District" name="district" options={DISTRICTS} required />
    <p className="text-sm">Community: <b>Urali Gounder</b></p>
    <label className="flex gap-2 text-sm"><input type="checkbox" name="terms" required /><span>I accept the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link></span></label>
    <button className="btn" disabled={busy}>Register</button><p role="status">{msg}</p>
  </form>;
}
