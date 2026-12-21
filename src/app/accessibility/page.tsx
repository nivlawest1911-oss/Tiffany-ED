import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Accessibility | EdIntel", description: "Draft accessibility statement for EdIntel and how to report barriers." };
const linkClass = "underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm";
export default function AccessibilityPage() {
  return (<main className="mx-auto max-w-3xl px-6 py-16">
    <h1 className="text-4xl font-bold">Accessibility</h1>
    <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">Draft pending review. We are working to improve accessibility and do not claim conformance with WCAG, Section 508, or any other standard on this page.</p>
    <h2 className="mt-10 text-2xl font-semibold">What we are improving</h2>
    <ul className="mt-3 list-disc space-y-2 pl-6"><li>Logical heading order and landmarks</li><li>Visible keyboard focus and controls that are not nested inside other controls</li><li>Labels and instructions for forms, not placeholder-only fields</li><li>Text alternatives and sufficient color contrast</li></ul>
    <h2 className="mt-10 text-2xl font-semibold">Report a barrier</h2>
    <p className="mt-3">If any part of EdIntel is difficult to use with assistive technology, please tell us through the <Link className={linkClass} href="/contact">contact page</Link> and include the page address and what happened.</p>
    <nav aria-label="Legal and support" className="mt-12 flex flex-wrap gap-4 border-t pt-6"><Link className={linkClass} href="/privacy">Privacy</Link><Link className={linkClass} href="/terms">Terms</Link><Link className={linkClass} href="/security">Security</Link><Link className={linkClass} href="/accessibility" aria-current="page">Accessibility</Link><Link className={linkClass} href="/help">Help</Link></nav>
  </main>);
}
