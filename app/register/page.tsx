'use client';
import Link from 'next/link';
import { useState } from 'react';
import { db, DISTRICTS, Field } from '@/lib/core';
export default function Register() {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [gender, setGender] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const form = new FormData(e.currentTarget); const files = (form.getAll('photo') as File[]).filter(f => f.size); form.delete('photo');
    if (files.length > 3 || files.some(f => f.size > 2097152)) { setBusy(false); return setMsg('Choose up to 3 photos, each under 2 MB.'); }
    const { email, password, terms, ...meta } = Object.fromEntries(form) as Record<string, string>;
    const { data, error } = await db.auth.signUp({ email, password, options: { data: meta } });
    let photoNote = '';
    if (files.length) {
      if (data.session && data.user) {
        const paths: string[] = [];
        for (const [n, file] of files.entries()) {
          const path = `${data.user.id}/${Date.now()}-${n}`;
          if (!(await db.storage.from('photos').upload(path, file)).error) paths.push(path);
        }
        const saved = paths.length ? await db.from('profiles').update({ photos: paths, photo_path: paths[0] }).eq('id', data.user.id) : { error: true };
        if (saved.error || paths.length < files.length) photoNote = ' Some photos did not upload. Add them from Edit profile.';
      } else photoNote = ' Add your photos from Edit profile after logging in.';
    }
    setBusy(false);
    if (error) setMsg(error.message.includes('Database error') ? 'Could not register. This mobile number may already be in use, or the age is below 18 (women) or 21 (men).' : error.message);
    else if (data.user?.identities?.length === 0) setMsg('This email is already registered. Please log in.');
    else setMsg(data.session ? 'Registered. Open your dashboard to complete your profile.' + photoNote : 'Check your email to confirm your account, then log in.' + photoNote);
  }
  return <form onSubmit={submit} className="panel mx-auto max-w-md space-y-3"><h1>Register free</h1>
    <Field label="Full name" name="full_name" required minLength={2} />
    <label className="block text-sm font-medium">Registering as
      <select name="gender" className="input" required value={gender} onChange={e => setGender(e.target.value)}><option value="">Select</option><option value="Female">Bride</option><option value="Male">Groom</option></select></label>
    <label className="block text-sm font-medium">{gender === 'Female' ? 'Bride photo' : gender === 'Male' ? 'Groom photo' : 'Profile photo'} (up to 3 photos, 2 MB each)
      <input className="input" type="file" name="photo" multiple accept="image/jpeg,image/png,image/webp" /></label>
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
