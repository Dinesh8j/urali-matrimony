'use client';
import Link from 'next/link';
import { useSettings } from '@/lib/core';
export default function Footer() {
  const s = useSettings();
  return <footer className="space-y-2 border-t-4 border-gold bg-maroon p-6 text-center text-sm text-white">
    {s?.helpline && <p>Helpline: <a className="font-semibold underline" href={`tel:${s.helpline.replace(/ /g, '')}`}>{s.helpline}</a></p>}
    {s?.instagram && <p><a className="underline" href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer">Instagram: @{s.instagram}</a></p>}
    <p className="flex justify-center gap-4"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></p>
  </footer>;
}
