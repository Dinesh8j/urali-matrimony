'use client';
import Link from 'next/link';
import { useSettings } from '@/lib/core';
export default function Home() {
  const s = useSettings();
  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-2xl border-2 border-gold bg-maroon">
      <img src="/hero.jpg" alt="Bride and groom in traditional Tamil dress" className="aspect-video w-full object-cover" />
      <div className="bg-maroon px-5 py-6 text-center text-white md:absolute md:inset-x-0 md:bottom-0 md:bg-transparent md:bg-gradient-to-t md:from-maroon md:via-maroon/85 md:to-transparent md:pt-16">
        <h1 style={{ color: '#fff' }}>Urali Gounder Matrimony</h1>
        <p className="mt-1 text-lg">Find Your Perfect Life Partner Within the Urali Gounder Community.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3"><Link href="/register" className="btn btn-gold">Register free</Link><Link href="/browse" className="btn border border-white">Browse profiles</Link></div>
      </div>
    </section>
    <section><h2>How it works</h2><ol className="mt-3 grid list-inside list-decimal gap-3 md:grid-cols-3">
      <li className="panel">Register and add your photo and details.</li><li className="panel">Our admin checks your profile and adds a Verified badge.</li><li className="panel">Browse matches for free.</li></ol></section>
    <section className="panel text-center"><h2>Affordable contact access</h2><p>Browsing is free. {s ? (s.contact_price === 0 ? 'Viewing contact numbers is free right now.' : `Viewing a member’s mobile number costs ₹${s.contact_price}, once per profile.`) : ''}</p></section>
  </div>;
}
