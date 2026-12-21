import Link from 'next/link';
const linkClass = 'underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm';
const links = [{ href: '/privacy', label: 'Privacy' }, { href: '/terms', label: 'Terms' }, { href: '/security', label: 'Security' }, { href: '/accessibility', label: 'Accessibility' }, { href: '/help', label: 'Help' }, { href: '/contact', label: 'Contact' }, { href: '/request-demo', label: 'Request a demo' }];
export default function Footer() {
  return (<footer className="border-t border-slate-200 bg-slate-50"><div className="mx-auto max-w-6xl px-6 py-10">
    <p className="font-semibold">EdIntel</p>
    <p className="mt-2 max-w-2xl text-sm text-slate-700">AI support for K-12 teaching and leadership, with educator review built in. Privacy, security, and accessibility pages are drafts pending review; confirm current documentation with us before sharing student data.</p>
    <nav aria-label="Footer" className="mt-6 flex flex-wrap gap-x-5 gap-y-2">{links.map((link) => <Link key={link.href} href={link.href} className={linkClass}>{link.label}</Link>)}</nav>
    <p className="mt-6 text-sm text-slate-600">© {new Date().getFullYear()} EdIntel. All rights reserved.</p>
  </div></footer>);
}
