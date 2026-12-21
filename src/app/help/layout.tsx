import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Help Center | EdIntel', description: 'Get help with EdIntel, request a demo, or contact support.' };
const linkClass = 'underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm';
export default function HelpLayout({ children }: { children: ReactNode }) {
  return (<><section aria-label="Support options" className="mx-auto max-w-3xl px-6 pt-8">
    <form action="/contact" method="get" role="search" className="flex flex-wrap gap-3"><div className="min-w-64 flex-1"><label htmlFor="help-search" className="font-medium">Search help or describe your issue</label><input id="help-search" name="q" type="search" placeholder="e.g., How do I invite teachers?" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500" /></div><button type="submit" className="self-end rounded-md bg-blue-600 px-4 py-2 font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Contact support</button></form>
    <nav aria-label="Help shortcuts" className="mt-4 flex flex-wrap gap-4"><Link className={linkClass} href="/request-demo">Request a demo</Link><Link className={linkClass} href="/contact">Contact us</Link><Link className={linkClass} href="/privacy">Privacy</Link><Link className={linkClass} href="/security">Security</Link><Link className={linkClass} href="/accessibility">Accessibility</Link></nav>
  </section>{children}</>);
}
