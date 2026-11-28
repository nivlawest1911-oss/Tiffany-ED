import ParentIntelHub from '@/components/parent/ParentIntelHub';
import {
  getParentLiteracyStudents,
  type GuardianSession,
} from '@/lib/dal/parent-literacy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function resolveGuardianSession(): Promise<GuardianSession | null> {
  // Fail-closed production guard: prevents demo fixture from executing on live production
  // until Better Auth server session verification is wired in the follow-up auth PR.
  if (process.env.VERCEL_ENV === 'production') {
    return null;
  }

  // TODO(auth): Replace preview/local fixture with Better Auth server session resolver
  // (e.g., auth.api.getSession({ headers: await headers() })) mapping verified guardianId + districtId.
  return {
    guardianId: 'guardian_demo_001',
    districtId: 'district_mobile_al',
    sessionId: 'sess_ephemeral_20261127',
    mfaVerified: true,
  };
}

export default async function ParentPortalPage() {
  const session = await resolveGuardianSession();

  if (!session) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center text-white/80">
          <h2 className="text-xl font-semibold mb-2">Guardian Authentication Required</h2>
          <p className="text-sm text-white/60">
            Please sign in through your verified school district account to access student intelligence.
          </p>
        </div>
      </main>
    );
  }

  const students = await getParentLiteracyStudents(session);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <ParentIntelHub students={students} />
    </main>
  );
}
