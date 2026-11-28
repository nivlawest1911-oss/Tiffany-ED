import { redirect } from 'next/navigation';
import ParentIntelHub from '@/components/parent/ParentIntelHub';
import { evaluateGuardianSession } from '@/lib/auth/guardian-session';
import { getParentLiteracyStudents } from '@/lib/dal/parent-literacy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ParentPortalPage() {
  const resolution = await evaluateGuardianSession({
    requireMfa: true,
  });

  if (resolution.status === 'UNAUTHENTICATED') {
    redirect('/sign-in?callbackUrl=%2Fparent-portal');
  }

  if (resolution.status === 'MFA_REQUIRED') {
    const target =
      resolution.reason === 'MFA_NOT_ENROLLED'
        ? '/settings/security/mfa-setup?callbackUrl=%2Fparent-portal'
        : '/sign-in/mfa?callbackUrl=%2Fparent-portal&reason=ferpa_step_up';
    redirect(target);
  }

  if (resolution.status === 'FORBIDDEN') {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <section
          role="alert"
          aria-label="Parent Portal Access Restricted"
          className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950"
        >
          <h1 className="text-xl font-semibold">
            Guardian Account Verification Required
          </h1>
          <p className="text-sm leading-relaxed">
            This portal is restricted to verified parents and legal guardians
            linked to an active school district account. Please contact your
            school’s front office or district family support desk if you believe
            you should have access.
          </p>
        </section>
      </main>
    );
  }

  const students = await getParentLiteracyStudents(resolution.session);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <ParentIntelHub students={students} />
    </main>
  );
}
