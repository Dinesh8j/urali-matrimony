import './globals.css';
import Link from 'next/link';
export const metadata = { title: 'Urali Gounder Matrimony', description: 'Matrimony for the Urali Gounder community' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arima:wght@500;700&family=Mukta+Malar:wght@400;600&display=swap" /></head><body>
    <header className="flex flex-wrap justify-between gap-3 border-b-4 border-gold bg-maroon px-5 py-3 text-white">
      <Link href="/" className="font-bold">Urali Gounder Matrimony</Link>
      <nav className="flex gap-4 text-sm"><Link href="/browse">Browse</Link><Link href="/dashboard">Dashboard</Link><Link href="/login">Login</Link></nav>
    </header>
    <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    <footer className="flex justify-center gap-4 border-t border-gold/40 p-5 text-sm"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></footer>
  </body></html>;
}
