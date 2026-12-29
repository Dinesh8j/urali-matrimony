'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { db } from '@/lib/core';
// Sends people to /reset when they arrive from a password-recovery email, wherever the link lands.
export default function AuthListener() {
  const router = useRouter();
  useEffect(() => {
    if (location.hash.includes('type=recovery') && location.pathname !== '/reset') router.replace('/reset');
    const { data } = db.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') router.replace('/reset'); });
    return () => data.subscription.unsubscribe();
  }, [router]);
  return null;
}
