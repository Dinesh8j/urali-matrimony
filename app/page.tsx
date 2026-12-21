import Link from 'next/link';
export default function Home() {
  return <div className="space-y-12">
    <section className="rounded-t-[10rem] border-2 border-gold px-6 py-16 text-center">
      <h1>Urali Gounder Matrimony</h1>
      <p className="mx-auto mt-3 max-w-md text-lg">Find Your Perfect Life Partner Within the Urali Gounder Community.</p>
      <div className="mt-6 flex justify-center gap-3"><Link href="/register" className="btn">Register free</Link><Link href="/browse" className="btn">Browse profiles</Link></div>
    </section>
    <section><h2>How it works</h2><ol className="mt-3 list-decimal space-y-1 pl-5"><li>Register and complete your profile.</li><li>Our admin checks it and adds a Verified badge.</li><li>Browse matches for free.</li></ol></section>
    <section><h2>Affordable contact access</h2><p>Viewing a member’s mobile number will cost ₹25, once per profile. Payments are opening soon.</p></section>
  </div>;
}
