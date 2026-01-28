-- Migration: Audit Log Immutability
-- Requirements: 12.6
-- Ensure audit logs cannot be modified or deleted

-- Create trigger function to prevent updates
CREATE OR REPLACE FUNCTION prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs tidak dapat dimodifikasi atau dihapus untuk menjaga integritas audit trail';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to prevent UPDATE on audit_logs
CREATE TRIGGER prevent_audit_log_update
  BEFORE UPDATE ON audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_log_modification();

-- Create trigger to prevent DELETE on audit_logs
CREATE TRIGGER prevent_audit_log_delete
  BEFORE DELETE ON audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_log_modification();

-- Add comment
COMMENT ON FUNCTION prevent_audit_log_modification() IS 'Prevents any modification or deletion of audit log entries to maintain audit trail integrity';
COMMENT ON TRIGGER prevent_audit_log_update ON audit_logs IS 'Prevents updates to audit log entries';
COMMENT ON TRIGGER prevent_audit_log_delete ON audit_logs IS 'Prevents deletion of audit log entries';

-- Verify RLS policies are in place
-- The existing RLS policies already prevent UPDATE and DELETE operations
-- by only allowing SELECT (for admins) and INSERT (for system)
-- This trigger provides an additional layer of protection at the database level
