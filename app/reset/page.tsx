'use client';
import { useState } from 'react';
import { db, Field } from '@/lib/core';
export default function Reset() {
  const [msg, setMsg] = useState('');
  return <form className="mx-auto max-w-md space-y-3" onSubmit={async e => { e.preventDefault();
    const { error } = await db.auth.updateUser({ password: String(new FormData(e.currentTarget).get('password')) });
    setMsg(error?.message ?? 'Password updated.'); }}>
    <h1>Set a new password</h1><Field label="New password" name="password" type="password" required minLength={8} /><button className="btn">Save password</button><p role="status">{msg}</p>
  </form>;
}
