import type { Metadata } from 'next';
import type { ReactNode } from 'react';
export const metadata: Metadata = { title: 'Terms of Service (Draft) | EdIntel', description: 'Draft terms of service for EdIntel, pending legal review.' };
export default function TermsLayout({ children }: { children: ReactNode }) {
  return (<><div role="note" className="mx-auto max-w-3xl px-6 pt-8"><p className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">Draft pending legal review. Confirm the current agreement with EdIntel before relying on these terms.</p></div>{children}</>);
}
