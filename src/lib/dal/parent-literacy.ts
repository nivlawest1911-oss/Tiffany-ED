import 'server-only';
import { cache } from 'react';
import crypto from 'node:crypto';
import {
  ParentLiteracyStudentDTOSchema,
  type ParentLiteracyStudentDTO,
} from '@/lib/schemas/parent-literacy';

export interface GuardianSession {
  guardianId: string;
  districtId: string;
  sessionId: string;
  mfaVerified: boolean;
}

interface RawSisStudentLiteracyRow {
  sisStudentId: string;
  firstName: string;
  gradeLabel: string;
  phonicsPct: number;
  fluencyPct: number;
  comprehensionPct: number;
  snapshotDate: string;
  /** Verified custodial link from SIS guardianship table */
  hasFerpaAccess: boolean;
  /** Stripped before client serialization */
  iepStatusFlag?: boolean;
}

/**
 * Generates a deterministic, session-scoped surrogate UUID so raw SIS IDs
 * never traverse the React Server Component payload.
 */
function toOpaqueStudentId(sisStudentId: string, sessionId: string): string {
  const hash = crypto
    .createHmac('sha256', sessionId)
    .update(sisStudentId)
    .digest('hex');

  // Format first 32 hex chars as RFC 4122 v4-shaped UUID
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `a${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}

function deriveStatusBand(
  phonics: number,
  fluency: number,
  comprehension: number
): 'ON_TRACK' | 'MAKING_PROGRESS' {
  const minScore = Math.min(phonics, fluency, comprehension);
  return minScore >= 75 ? 'ON_TRACK' : 'MAKING_PROGRESS';
}

/**
 * Replace with Secure Compute private DB / SIS query adapter.
 * Must enforce WHERE guardian_id = $1 AND has_ferpa_access = true.
 */
async function fetchVerifiedGuardianStudents(
  _session: GuardianSession
): Promise<RawSisStudentLiteracyRow[]> {
  // Deterministic fallback fixture matching current Parent Portal schema
  return [
    {
      sisStudentId: 'SIS-10492',
      firstName: 'Liam',
      gradeLabel: 'Grade 3',
      phonicsPct: 84,
      fluencyPct: 71,
      comprehensionPct: 82,
      snapshotDate: '2026-11-24',
      hasFerpaAccess: true,
      iepStatusFlag: false,
    },
    {
      sisStudentId: 'SIS-10817',
      firstName: 'Sophia',
      gradeLabel: 'Grade 2',
      phonicsPct: 64,
      fluencyPct: 78,
      comprehensionPct: 80,
      snapshotDate: '2026-11-24',
      hasFerpaAccess: true,
      iepStatusFlag: false,
    },
  ];
}

/**
 * Append-only FERPA 34 CFR § 99.32 access audit record.
 * Wire to EdIntel immutable audit sink over Secure Compute.
 */
async function appendFerpaAuditLog(entry: {
  guardianId: string;
  districtId: string;
  accessedStudentCount: number;
  scope: 'PARENT_LITERACY_GUIDE_READ';
  occurredAtIso: string;
}): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    console.info('[FERPA_AUDIT]', JSON.stringify(entry));
  }
  // TODO: await auditClient.insert(ferpaAccessLogs).values(entry);
}

/**
 * Request-memoized DAL entrypoint for the Parent Portal Server Component.
 */
export const getParentLiteracyStudents = cache(
  async (
    session: GuardianSession | null
  ): Promise<ParentLiteracyStudentDTO[]> => {
    if (!session || !session.guardianId) {
      throw new Error('UNAUTHORIZED_GUARDIAN_SESSION');
    }

    const rawRows = await fetchVerifiedGuardianStudents(session);

    // Enforce ABAC custodial gate in application layer as defense-in-depth
    const authorizedRows = rawRows.filter((row) => row.hasFerpaAccess === true);

    const sanitizedDtos: ParentLiteracyStudentDTO[] = authorizedRows.map(
      (row) => {
        const candidate = {
          opaqueId: toOpaqueStudentId(row.sisStudentId, session.sessionId),
          firstName: row.firstName.trim(),
          gradeLabel: row.gradeLabel.trim(),
          statusBand: deriveStatusBand(
            row.phonicsPct,
            row.fluencyPct,
            row.comprehensionPct
          ),
          metrics: {
            phonics: Math.round(row.phonicsPct),
            fluency: Math.round(row.fluencyPct),
            comprehension: Math.round(row.comprehensionPct),
          },
          snapshotDate: row.snapshotDate,
        };

        // Strict runtime schema validation strips unknown/PII keys
        return ParentLiteracyStudentDTOSchema.parse(candidate);
      }
    );

    await appendFerpaAuditLog({
      guardianId: session.guardianId,
      districtId: session.districtId,
      accessedStudentCount: sanitizedDtos.length,
      scope: 'PARENT_LITERACY_GUIDE_READ',
      occurredAtIso: new Date().toISOString(),
    });

    return sanitizedDtos;
  }
);

export const resolveParentLiteracyStudents = getParentLiteracyStudents;
