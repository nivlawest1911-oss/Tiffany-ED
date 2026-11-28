import ParentLiteracyGuide from '@/components/parent/ParentLiteracyGuide';
import {
  getParentLiteracyStudents,
  type GuardianSession,
} from '@/lib/dal/parent-literacy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Replace with your existing Vercel Auth / NextAuth session resolver.
 */
async function resolveGuardianSession(): Promise<GuardianSession | null> {
  return {
    guardianId: 'guardian_demo_001',
    districtId: 'district_mobile_al',
    sessionId: 'sess_ephemeral_20261127',
    mfaVerified: true,
  };
}

export default async function ParentPortalPage() {
  const session = await resolveGuardianSession();
  const students = await getParentLiteracyStudents(session);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <ParentLiteracyGuide students={students} />
    </main>
  );
}
