'use client';
import { useState } from 'react';
import { db, Field } from '@/lib/core';
export default function Forgot() {
  const [msg, setMsg] = useState('');
  return <form className="panel mx-auto max-w-md space-y-3" onSubmit={async e => { e.preventDefault();
    const { error } = await db.auth.resetPasswordForEmail(String(new FormData(e.currentTarget).get('email')), { redirectTo: `${location.origin}/reset` });
    setMsg(error?.message ?? 'If that email is registered, a reset link is on its way.'); }}>
    <h1>Forgot password</h1><Field label="Email" name="email" type="email" required /><button className="btn">Send reset link</button><p role="status">{msg}</p>
  </form>;
}
