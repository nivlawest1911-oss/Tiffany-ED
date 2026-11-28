import 'server-only';
import { headers } from 'next/headers';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import type { GuardianSession } from '@/lib/dal/parent-literacy';

/** Maximum age of an MFA step-up verification before re-prompting on FERPA reads */
export const FERPA_MFA_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours

const GUARDIAN_ALLOWED_ROLES = new Set(['guardian', 'parent']);

const DistrictIdPattern = /^[a-z0-9][a-z0-9_-]{2,63}$/i;

/**
 * Runtime contract for Better Auth session payloads entering the Parent Portal.
 * Accommodates both standard `districtId` and EdIntel Prisma schema `district`.
 */
export const BetterAuthRawSessionSchema = z.object({
  session: z.object({
    id: z.string().min(8),
    expiresAt: z.coerce.date(),
    /** Optional Better Auth twoFactor / custom step-up timestamp */
    mfaVerifiedAt: z.coerce.date().nullable().optional(),
    /** Optional boolean claim if MFA state is stamped directly on the session row */
    mfaVerified: z.boolean().optional(),
  }),
  user: z.object({
    id: z.string().min(1),
    role: z.string().min(1).optional(),
    districtId: z
      .string()
      .regex(DistrictIdPattern, 'Malformed district identifier')
      .optional(),
    district: z
      .string()
      .regex(DistrictIdPattern, 'Malformed district identifier')
      .optional(),
    twoFactorEnabled: z.boolean().optional(),
  }),
});

export type BetterAuthRawSession = z.infer<typeof BetterAuthRawSessionSchema>;

export type GuardianSessionResolution =
  | { status: 'AUTHENTICATED'; session: GuardianSession }
  | { status: 'UNAUTHENTICATED' }
  | {
      status: 'MFA_REQUIRED';
      reason: 'MFA_NOT_ENROLLED' | 'MFA_STEP_UP_EXPIRED';
      userId: string;
    }
  | {
      status: 'FORBIDDEN';
      reason:
        | 'ROLE_MISMATCH'
        | 'MISSING_DISTRICT_CLAIM'
        | 'MALFORMED_SESSION_CLAIMS';
      userId?: string;
    };

export interface GuardianSessionResolverDeps {
  getRawSession?: () => Promise<unknown>;
  now?: () => Date;
  requireMfa?: boolean;
  mfaMaxAgeMs?: number;
}

/**
 * Pure, testable core evaluator mapping a raw Better Auth session payload
 * to a strict fail-closed GuardianSessionResolution.
 */
export async function evaluateGuardianSession(
  deps: GuardianSessionResolverDeps = {}
): Promise<GuardianSessionResolution> {
  const now = (deps.now ?? (() => new Date()))();
  const requireMfa = deps.requireMfa ?? true;
  const mfaMaxAgeMs = deps.mfaMaxAgeMs ?? FERPA_MFA_MAX_AGE_MS;

  let raw: unknown;
  try {
    if (deps.getRawSession) {
      raw = await deps.getRawSession();
    } else {
      const requestHeaders = await headers();
      raw = await auth.api.getSession({
        headers: requestHeaders,
        query: {
          // Critical for FERPA: bypass cookie cache so revoked sessions fail immediately
          disableCookieCache: true,
        },
      });
    }
  } catch {
    // Fail closed on upstream auth store or cryptographic verification errors
    return { status: 'UNAUTHENTICATED' };
  }

  if (!raw) {
    return { status: 'UNAUTHENTICATED' };
  }

  const parsed = BetterAuthRawSessionSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: 'FORBIDDEN', reason: 'MALFORMED_SESSION_CLAIMS' };
  }

  const { session, user } = parsed.data;

  // 1. Reject expired sessions deterministically
  if (session.expiresAt.getTime() <= now.getTime()) {
    return { status: 'UNAUTHENTICATED' };
  }

  // 2. Enforce strict guardian/parent role boundary (blocks confused-deputy access)
  const normalizedRole = user.role?.trim().toLowerCase() ?? '';
  if (!GUARDIAN_ALLOWED_ROLES.has(normalizedRole)) {
    return {
      status: 'FORBIDDEN',
      reason: 'ROLE_MISMATCH',
      userId: user.id,
    };
  }

  // 3. Require server-signed tenant/district claim for PostgreSQL RLS binding
  const resolvedDistrict = user.districtId || user.district;
  if (!resolvedDistrict) {
    return {
      status: 'FORBIDDEN',
      reason: 'MISSING_DISTRICT_CLAIM',
      userId: user.id,
    };
  }

  // 4. Enforce NIST AAL2 MFA step-up for FERPA student record access
  const mfaVerifiedTimestamp = session.mfaVerifiedAt?.getTime() ?? null;
  const isFreshMfaTimestamp =
    mfaVerifiedTimestamp !== null &&
    mfaVerifiedTimestamp <= now.getTime() &&
    now.getTime() - mfaVerifiedTimestamp <= mfaMaxAgeMs;

  const isMfaSatisfied =
    Boolean(user.twoFactorEnabled) &&
    (isFreshMfaTimestamp || session.mfaVerified === true);

  if (requireMfa && !isMfaSatisfied) {
    return {
      status: 'MFA_REQUIRED',
      reason: user.twoFactorEnabled
        ? 'MFA_STEP_UP_EXPIRED'
        : 'MFA_NOT_ENROLLED',
      userId: user.id,
    };
  }

  return {
    status: 'AUTHENTICATED',
    session: {
      guardianId: user.id,
      districtId: resolvedDistrict,
      sessionId: session.id,
      mfaVerified: isMfaSatisfied,
    },
  };
}
