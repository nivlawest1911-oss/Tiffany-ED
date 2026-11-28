import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import {
  resolveParentLiteracyStudents,
  type GuardianSession,
} from '@/lib/dal/parent-literacy';

const runtimeDbUrl = process.env.DATABASE_TEST_URL;
const migrationDbUrl = process.env.DATABASE_MIGRATION_URL;
const describePg = runtimeDbUrl ? describe : describe.skip;

const SEEDED_DISTRICT_ID = 'district_mobile_al';
const SEEDED_GUARDIAN_ID = 'guardian_e2e_preview';

describePg(
  'PostgreSQL FORCE RLS, Production DAL & FERPA 34 CFR § 99.32 Immutability',
  () => {
    let runtimePool: Pool;
    let migrationPool: Pool | null = null;

    beforeAll(() => {
      runtimePool = new Pool({ connectionString: runtimeDbUrl });
      if (migrationDbUrl) {
        migrationPool = new Pool({ connectionString: migrationDbUrl });
      }
    });

    afterAll(async () => {
      await runtimePool.end();
      if (migrationPool) {
        await migrationPool.end();
      }
    });

    it('proves the runtime connection executes strictly as a NOSUPERUSER + NOBYPASSRLS role', async () => {
      const res = await runtimePool.query<{
        rolname: string;
        rolsuper: boolean;
        rolbypassrls: boolean;
      }>(
        `SELECT rolname, rolsuper, rolbypassrls
         FROM pg_roles
         WHERE rolname = current_user`
      );

      expect(res.rows).toHaveLength(1);
      expect(res.rows[0].rolname).toBe('edintel_parent_portal_app');
      expect(res.rows[0].rolsuper).toBe(false);
      expect(res.rows[0].rolbypassrls).toBe(false);
    });

    it('fails closed (returns 0 rows) when transaction-local RLS context variables are unset', async () => {
      const client = await runtimePool.connect();
      try {
        await client.query('BEGIN');

        const links = await client.query('SELECT * FROM guardian_student_links');
        const snapshots = await client.query(
          'SELECT * FROM student_literacy_snapshots'
        );

        expect(links.rows).toHaveLength(0);
        expect(snapshots.rows).toHaveLength(0);

        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    });

    it('enforces exact district and non-revoked custodial isolation under FORCE RLS', async () => {
      const client = await runtimePool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `SELECT set_config('app.district_id', $1, true),
                  set_config('app.guardian_id', $2, true)`,
          [SEEDED_DISTRICT_ID, SEEDED_GUARDIAN_ID]
        );

        const res = await client.query<{
          district_id: string;
          sis_student_id: string;
          first_name: string;
        }>(
          `SELECT district_id, sis_student_id, first_name
           FROM student_literacy_snapshots
           ORDER BY sis_student_id ASC`
        );

        expect(res.rows.map((r) => r.sis_student_id)).toEqual([
          'SIS-10492',
          'SIS-10817',
        ]);
        expect(res.rows.map((r) => r.first_name)).toEqual(['Liam', 'Sophia']);

        // Explicitly confirm negative fixtures remain invisible
        expect(
          res.rows.some((r) => r.sis_student_id === 'SIS-REVOKED-001')
        ).toBe(false);
        expect(
          res.rows.some((r) => r.sis_student_id === 'SIS-CROSS-901')
        ).toBe(false);

        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    });

    it('executes the unmocked DAL end-to-end and appends a SHA-256 FERPA audit record', async () => {
      const session: GuardianSession = {
        guardianId: SEEDED_GUARDIAN_ID,
        districtId: SEEDED_DISTRICT_ID,
        sessionId: 'ci_rls_live_session_001',
        mfaVerified: true,
      };

      const beforeAudit = await runtimePool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM ferpa_access_audit_logs
         WHERE district_id = $1 AND guardian_id = $2`,
        [SEEDED_DISTRICT_ID, SEEDED_GUARDIAN_ID]
      );

      const dtos = await resolveParentLiteracyStudents(session);

      expect(dtos.length).toBeGreaterThanOrEqual(2);
      expect(dtos.map((d) => d.firstName).sort()).toEqual(
        expect.arrayContaining(['Liam', 'Sophia'])
      );

      for (const dto of dtos) {
        expect(dto.opaqueId).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/i
        );
        expect('sisStudentId' in dto).toBe(false);
        expect('iepStatusFlag' in dto).toBe(false);
      }

      const afterAudit = await runtimePool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM ferpa_access_audit_logs
         WHERE district_id = $1 AND guardian_id = $2`,
        [SEEDED_DISTRICT_ID, SEEDED_GUARDIAN_ID]
      );

      expect(Number(afterAudit.rows[0].count)).toBe(
        Number(beforeAudit.rows[0].count) + 1
      );
    });

    it('enforces dual-layer FERPA audit immutability (ACL denial for runtime role + trigger denial for migrator)', async () => {
      const inserted = await runtimePool.query<{ id: string }>(
        `INSERT INTO ferpa_access_audit_logs
           (district_id, guardian_id, session_id_hash, accessed_student_count, scope, integrity_digest_sha256)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          SEEDED_DISTRICT_ID,
          SEEDED_GUARDIAN_ID,
          'a'.repeat(64),
          2,
          'PARENT_LITERACY_GUIDE_READ',
          'b'.repeat(64),
        ]
      );
      const auditId = inserted.rows[0].id;

      // Layer 1: Runtime role lacks UPDATE/DELETE grants (fails at PostgreSQL ACL layer)
      await expect(
        runtimePool.query(
          `UPDATE ferpa_access_audit_logs SET accessed_student_count = 0 WHERE id = $1`,
          [auditId]
        )
      ).rejects.toThrow(/permission denied/i);

      await expect(
        runtimePool.query(`DELETE FROM ferpa_access_audit_logs WHERE id = $1`, [
          auditId,
        ])
      ).rejects.toThrow(/permission denied/i);

      // Layer 2: Even an elevated migrator/owner role is blocked by trg_ferpa_audit_no_mutation
      if (migrationPool) {
        await expect(
          migrationPool.query(
            `UPDATE ferpa_access_audit_logs SET accessed_student_count = 0 WHERE id = $1`,
            [auditId]
          )
        ).rejects.toThrow(/FERPA_AUDIT_IMMUTABLE/);

        await expect(
          migrationPool.query(
            `DELETE FROM ferpa_access_audit_logs WHERE id = $1`,
            [auditId]
          )
        ).rejects.toThrow(/FERPA_AUDIT_IMMUTABLE/);
      }
    });
  }
);
