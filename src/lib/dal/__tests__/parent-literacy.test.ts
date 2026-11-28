import { describe, expect, it } from 'vitest';
import {
  getParentLiteracyStudents,
  type GuardianSession,
} from '@/lib/dal/parent-literacy';

describe('getParentLiteracyStudents — FERPA & ABAC Invariants', () => {
  const validSession: GuardianSession = {
    guardianId: 'guardian_test_001',
    districtId: 'district_mobile_al',
    sessionId: 'session_ephemeral_test',
    mfaVerified: true,
  };

  it('rejects unauthorized access when session is null', async () => {
    await expect(getParentLiteracyStudents(null)).rejects.toThrow(
      'UNAUTHORIZED_GUARDIAN_SESSION'
    );
  });

  it('rejects access when guardianId is missing or empty', async () => {
    await expect(
      getParentLiteracyStudents({ ...validSession, guardianId: '' })
    ).rejects.toThrow('UNAUTHORIZED_GUARDIAN_SESSION');
  });

  it('returns sanitized student DTOs with session-scoped surrogate UUIDs', async () => {
    const students = await getParentLiteracyStudents(validSession);
    expect(students.length).toBeGreaterThan(0);

    for (const student of students) {
      expect(student.opaqueId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
      expect(student.firstName).toBeTruthy();
      expect(student.metrics.phonics).toBeGreaterThanOrEqual(0);
      expect(student.metrics.fluency).toBeGreaterThanOrEqual(0);
      expect(student.metrics.comprehension).toBeGreaterThanOrEqual(0);
      expect(['ON_TRACK', 'MAKING_PROGRESS']).toContain(student.statusBand);
    }
  });
});
