-- Idempotently provision the non-superuser, NOBYPASSRLS runtime identity for CI verification
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = 'edintel_parent_portal_app'
  ) THEN
    CREATE ROLE edintel_parent_portal_app
      LOGIN
      PASSWORD 'ci_ephemeral_rls_runtime_pass'
      NOSUPERUSER
      NOCREATEDB
      NOCREATEROLE
      NOINHERIT
      NOBYPASSRLS;
  ELSE
    ALTER ROLE edintel_parent_portal_app
      WITH LOGIN
      NOSUPERUSER
      NOCREATEDB
      NOCREATEROLE
      NOINHERIT
      NOBYPASSRLS;
  END IF;
END
$$;

-- Strip implicit PUBLIC schema/table grants (PostgreSQL hardening baseline)
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;

-- Grant minimal operational surface required by src/lib/dal/parent-literacy.ts
GRANT USAGE ON SCHEMA public TO edintel_parent_portal_app;

REVOKE ALL ON TABLE guardian_student_links FROM edintel_parent_portal_app;
REVOKE ALL ON TABLE student_literacy_snapshots FROM edintel_parent_portal_app;
REVOKE ALL ON TABLE ferpa_access_audit_logs FROM edintel_parent_portal_app;

GRANT SELECT ON TABLE guardian_student_links TO edintel_parent_portal_app;
GRANT SELECT ON TABLE student_literacy_snapshots TO edintel_parent_portal_app;
GRANT INSERT, SELECT ON TABLE ferpa_access_audit_logs TO edintel_parent_portal_app;
