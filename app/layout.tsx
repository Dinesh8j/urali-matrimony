import './globals.css';
import Link from 'next/link';
import Footer from './footer';
import AuthListener from './auth-listener';
export const metadata = { title: 'Urali Gounder Matrimony', description: 'Matrimony for the Urali Gounder community' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arima:wght@500;700&family=Mukta+Malar:wght@400;600&display=swap" /></head><body><AuthListener />
    <header className="sticky top-0 z-20 border-b-4 border-gold bg-maroon text-white shadow">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="text-lg font-bold">🪔 Urali Gounder Matrimony</Link>
        <nav className="flex items-center gap-5 text-sm font-semibold"><Link href="/browse">Browse</Link><Link href="/dashboard">Dashboard</Link><Link href="/login">Login</Link><Link href="/register" className="btn btn-gold !py-1.5">Register</Link></nav>
      </div></header>
    <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    <Footer />
  </body></html>;
}
