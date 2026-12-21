import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Security | EdIntel", description: "Draft security overview for EdIntel. Confirm current controls and compliance status before relying on this page." };
const linkClass = "underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm";
export default function SecurityPage() {
  return (<main className="mx-auto max-w-3xl px-6 py-16">
    <h1 className="text-4xl font-bold">Security</h1>
    <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">Draft pending review. This page does not claim FERPA, COPPA, SOC 2, or any other compliance or certification status. Schools should confirm current controls, subprocessors, and contract terms with EdIntel before sharing student data.</p>
    <h2 className="mt-10 text-2xl font-semibold">Our approach</h2>
    <p className="mt-3">EdIntel is designed with student-privacy requirements in mind, including least-privilege access, authenticated accounts, and keeping integration credentials out of public pages. Specific controls may vary by deployment and plan.</p>
    <h2 className="mt-10 text-2xl font-semibold">Questions or a security review</h2>
    <p className="mt-3">Use the <Link className={linkClass} href="/contact">contact page</Link> to request current documentation for your district review. Please do not send student records through public forms or email.</p>
    <nav aria-label="Legal and support" className="mt-12 flex flex-wrap gap-4 border-t pt-6"><Link className={linkClass} href="/privacy">Privacy</Link><Link className={linkClass} href="/terms">Terms</Link><Link className={linkClass} href="/security" aria-current="page">Security</Link><Link className={linkClass} href="/accessibility">Accessibility</Link><Link className={linkClass} href="/help">Help</Link></nav>
  </main>);
}
