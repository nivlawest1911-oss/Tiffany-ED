import type { Metadata } from 'next';
import type { ReactNode } from 'react';
export const metadata: Metadata = { title: 'Privacy Policy (Draft) | EdIntel', description: 'Draft privacy policy for EdIntel, pending legal review.' };
export default function PrivacyLayout({ children }: { children: ReactNode }) {
  return (<><div role="note" className="mx-auto max-w-3xl px-6 pt-8"><p className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">Draft pending legal review. Statements below about compliance or certifications should be confirmed with EdIntel before relying on them.</p></div>{children}</>);
}
