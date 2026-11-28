import { describe, expect, it, vi } from 'vitest';
import {
  evaluateGuardianSession,
  FERPA_MFA_MAX_AGE_MS,
} from '@/lib/auth/guardian-session';

const FIXED_NOW = new Date('2026-11-27T20:00:00.000Z');

function buildValidSession(overrides?: {
  session?: Record<string, unknown>;
  user?: Record<string, unknown>;
}) {
  return {
    session: {
      id: 'sess_verified_99887766',
      expiresAt: new Date(FIXED_NOW.getTime() + 60 * 60 * 1000).toISOString(),
      mfaVerifiedAt: new Date(FIXED_NOW.getTime() - 10 * 60 * 1000).toISOString(),
      ...overrides?.session,
    },
    user: {
      id: 'usr_guardian_42',
      role: 'guardian',
      districtId: 'district_mobile_al',
      twoFactorEnabled: true,
      ...overrides?.user,
    },
  };
}

describe('evaluateGuardianSession — Better Auth FERPA Security Invariants', () => {
  it('resolves AUTHENTICATED with verified guardianId, districtId, and MFA assurance', async () => {
    const result = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () => buildValidSession(),
    });

    expect(result).toEqual({
      status: 'AUTHENTICATED',
      session: {
        guardianId: 'usr_guardian_42',
        districtId: 'district_mobile_al',
        sessionId: 'sess_verified_99887766',
        mfaVerified: true,
      },
    });
  });

  it('supports district fallback when districtId is absent', async () => {
    const result = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({
          user: { districtId: undefined, district: 'district_mobile_al' },
        }),
    });

    expect(result).toEqual({
      status: 'AUTHENTICATED',
      session: {
        guardianId: 'usr_guardian_42',
        districtId: 'district_mobile_al',
        sessionId: 'sess_verified_99887766',
        mfaVerified: true,
      },
    });
  });

  it('fails closed to UNAUTHENTICATED on null sessions, expired sessions, or thrown auth errors', async () => {
    const nullResult = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () => null,
    });
    expect(nullResult).toEqual({ status: 'UNAUTHENTICATED' });

    const expiredResult = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({
          session: {
            expiresAt: new Date(FIXED_NOW.getTime() - 1000).toISOString(),
          },
        }),
    });
    expect(expiredResult).toEqual({ status: 'UNAUTHENTICATED' });

    const thrownResult = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: vi.fn().mockRejectedValue(new Error('DB_CONN_RESET')),
    });
    expect(thrownResult).toEqual({ status: 'UNAUTHENTICATED' });
  });

  it('blocks non-guardian roles (student, teacher, admin) to prevent confused-deputy access', async () => {
    for (const role of ['student', 'teacher', 'district_admin', '']) {
      const result = await evaluateGuardianSession({
        now: () => FIXED_NOW,
        getRawSession: async () => buildValidSession({ user: { role } }),
      });

      expect(result.status).toBe('FORBIDDEN');
    }
  });

  it('rejects missing or malformed districtId claims prior to PostgreSQL RLS binding', async () => {
    const missing = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({ user: { districtId: undefined, district: undefined } }),
    });
    expect(missing).toEqual({
      status: 'FORBIDDEN',
      reason: 'MISSING_DISTRICT_CLAIM',
      userId: 'usr_guardian_42',
    });

    const injectionAttempt = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({ user: { districtId: "mobile'; DROP TABLE--" } }),
    });
    expect(injectionAttempt).toEqual({
      status: 'FORBIDDEN',
      reason: 'MALFORMED_SESSION_CLAIMS',
    });
  });

  it('enforces MFA enrollment and step-up freshness TTL (12 hours)', async () => {
    const unenrolled = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({ user: { twoFactorEnabled: false } }),
    });
    expect(unenrolled).toEqual({
      status: 'MFA_REQUIRED',
      reason: 'MFA_NOT_ENROLLED',
      userId: 'usr_guardian_42',
    });

    const staleMfa = await evaluateGuardianSession({
      now: () => FIXED_NOW,
      getRawSession: async () =>
        buildValidSession({
          session: {
            mfaVerifiedAt: new Date(
              FIXED_NOW.getTime() - FERPA_MFA_MAX_AGE_MS - 60_000
            ).toISOString(),
          },
        }),
    });
    expect(staleMfa).toEqual({
      status: 'MFA_REQUIRED',
      reason: 'MFA_STEP_UP_EXPIRED',
      userId: 'usr_guardian_42',
    });
  });
});
