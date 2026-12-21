import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Request a Demo | EdIntel", description: "Request an EdIntel demo. This form does not create an account." };
const fieldClass = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
const linkClass = "underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm";
export default function RequestDemoPage() {
  return (<main className="mx-auto max-w-2xl px-6 py-16">
    <h1 className="text-4xl font-bold">Request a demo</h1>
    <p className="mt-4">Tell us about your school or district and we will follow up to schedule a walkthrough. This is separate from registration: submitting opens your email app and does not create an EdIntel account. Already have an account? <Link className={linkClass} href="/login">Sign in</Link>.</p>
    <form className="mt-8 space-y-5" action="mailto:dralvinwest@transcendholisticwellness.com?subject=EdIntel%20demo%20request" method="post" encType="text/plain">
      <div><label htmlFor="demo-name" className="font-medium">Your name</label><input id="demo-name" name="name" autoComplete="name" required placeholder="e.g., Jordan Lee" className={fieldClass} /></div>
      <div><label htmlFor="demo-email" className="font-medium">Work email</label><input id="demo-email" name="email" type="email" autoComplete="email" required placeholder="e.g., you@school.edu" className={fieldClass} /></div>
      <div><label htmlFor="demo-organization" className="font-medium">School or district</label><input id="demo-organization" name="organization" autoComplete="organization" required placeholder="e.g., Example Unified School District" className={fieldClass} /></div>
      <div><label htmlFor="demo-role" className="font-medium">Your role</label><input id="demo-role" name="role" placeholder="e.g., Principal, teacher, or district administrator" className={fieldClass} /></div>
      <div><label htmlFor="demo-message" className="font-medium">What would you like to see?</label><textarea id="demo-message" name="message" rows={5} placeholder="e.g., Lesson planning and family communication for our middle schools" className={fieldClass} /><p className="mt-1 text-sm text-slate-600">Please do not include student records or other sensitive information.</p></div>
      <button type="submit" className="rounded-md bg-blue-600 px-5 py-3 font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Open email to request demo</button>
    </form>
    <nav aria-label="Legal and support" className="mt-12 flex flex-wrap gap-4 border-t pt-6"><Link className={linkClass} href="/privacy">Privacy</Link><Link className={linkClass} href="/terms">Terms</Link><Link className={linkClass} href="/security">Security</Link><Link className={linkClass} href="/accessibility">Accessibility</Link><Link className={linkClass} href="/help">Help</Link></nav>
  </main>);
}
