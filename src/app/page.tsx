'use client';
import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import InteractiveDemo from '@/components/landing/InteractiveDemo';
import { ArrowRight, BarChart3, BookOpen, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react';
const primaryCta = 'inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-3 font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
const secondaryCta = 'inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
const features = [
  { icon: BookOpen, title: 'Lesson and curriculum support', text: 'Draft, adapt, and organize instructional materials with educator review at every step.' },
  { icon: BarChart3, title: 'Insights for school teams', text: 'Bring classroom and school information together so teams can spot patterns and decide next steps.' },
  { icon: GraduationCap, title: 'Built for K-12 workflows', text: 'Tools shaped around teachers, school leaders, and district staff rather than generic office work.' },
  { icon: ShieldCheck, title: 'Privacy-conscious by design', text: 'Designed with student-privacy requirements in mind. Confirm current compliance status and contract terms with us before sharing student data.' },
];
export default function LandingPage() {
  const { user, isLoading } = useAuth();
  return (<div className="min-h-screen bg-white text-slate-950"><Navbar /><main>
    <section className="mx-auto max-w-6xl px-6 py-20 text-center">
      <p className="font-medium uppercase tracking-wide text-blue-700">EdIntel for schools and districts</p>
      <h1 className="mt-4 text-5xl font-bold">AI support for K-12 teaching and leadership</h1>
      <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-700">EdIntel helps educators plan, communicate, and make sense of school information, with people in control of final decisions. Results vary by school and implementation, so we would rather show you the product than promise a specific number of hours saved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/request-demo" className={primaryCta}>Request a demo <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>{isLoading ? null : user ? <Link href="/dashboard" className={secondaryCta}>Go to your dashboard</Link> : <Link href="/login" className={secondaryCta}>Sign in</Link>}</div>
      <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-700"><li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="h-4 w-4" /> Educator review built in</li><li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="h-4 w-4" /> Demo requests are separate from account registration</li><li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="h-4 w-4" /> Ask us about current privacy and security documentation</li></ul>
    </section>
    <section aria-labelledby="features-heading" className="mx-auto max-w-6xl px-6 py-16"><h2 id="features-heading" className="text-3xl font-bold">What EdIntel helps with</h2><div className="mt-8 grid gap-6 md:grid-cols-2">{features.map(({ icon: Icon, title, text }) => (<article key={title} className="rounded-lg border border-slate-200 p-6"><Icon aria-hidden="true" className="h-6 w-6 text-blue-700" /><h3 className="mt-4 text-xl font-semibold">{title}</h3><p className="mt-2 text-slate-700">{text}</p></article>))}</div></section>
    <section aria-labelledby="demo-heading" className="mx-auto max-w-6xl px-6 py-16"><h2 id="demo-heading" className="text-3xl font-bold">See EdIntel in action</h2><p className="mt-3 max-w-3xl text-slate-700">Explore the interactive preview, then request a guided demo for your school or district. Example names and data in previews are illustrative.</p><div className="mt-8"><InteractiveDemo /></div></section>
    <section aria-labelledby="next-steps-heading" className="mx-auto max-w-6xl px-6 py-16 text-center"><h2 id="next-steps-heading" className="text-3xl font-bold">Talk with us about fit, privacy, and pricing</h2><p className="mx-auto mt-3 max-w-3xl text-slate-700">We can walk through current capabilities, implementation, and the documentation your district needs for review.</p><div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/request-demo" className={primaryCta}>Request a demo</Link><Link href="/pricing" className={secondaryCta}>View pricing</Link><Link href="/contact" className={secondaryCta}>Contact us</Link></div></section>
  </main><Footer /></div>);
}
