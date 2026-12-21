import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Page not found | EdIntel', robots: { index: false, follow: false } };
const primary = 'inline-flex rounded-md bg-blue-600 px-5 py-3 font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
const secondary = 'inline-flex rounded-md border border-slate-300 px-5 py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
export default function NotFound() {
  return (<main className="mx-auto max-w-2xl px-6 py-24 text-center"><p className="font-medium uppercase tracking-wide text-blue-700">404</p><h1 className="mt-3 text-4xl font-bold">Page not found</h1><p className="mt-4 text-slate-700">Sorry, the page you are looking for does not exist or may have moved.</p><div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/" className={primary}>Go to homepage</Link><Link href="/help" className={secondary}>Visit Help Center</Link><Link href="/contact" className={secondary}>Contact us</Link></div></main>);
}
