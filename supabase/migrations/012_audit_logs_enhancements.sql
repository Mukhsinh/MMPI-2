-- Enhance audit_logs table with additional fields if needed
-- This migration ensures audit_logs table has all necessary fields

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_type ON audit_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON audit_logs(resource_type);

-- Add function to automatically log certain actions
CREATE OR REPLACE FUNCTION log_audit_event(
  p_user_id UUID,
  p_action_type TEXT,
  p_resource_type TEXT,
  p_resource_id TEXT,
  p_details JSONB DEFAULT NULL,
  p_ip_address TEXT DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO audit_logs (
    user_id,
    action_type,
    resource_type,
    resource_id,
    details,
    ip_address,
    user_agent
  ) VALUES (
    p_user_id,
    p_action_type,
    p_resource_type,
    p_resource_id,
    p_details,
    p_ip_address,
    p_user_agent
  )
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- Create trigger function for automatic audit logging on score changes
CREATE OR REPLACE FUNCTION trigger_audit_score_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF (TG_OP = 'UPDATE' AND OLD.t_score != NEW.t_score) THEN
    PERFORM log_audit_event(
      auth.uid(),
      'SCORE_CHANGE',
      'T_SCORE',
      NEW.id::TEXT,
      jsonb_build_object(
        'scale_name', NEW.scale_name,
        'old_t_score', OLD.t_score,
        'new_t_score', NEW.t_score,
        'test_session_id', NEW.test_session_id
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Attach trigger to t_scores table
DROP TRIGGER IF EXISTS audit_t_score_changes ON t_scores;
CREATE TRIGGER audit_t_score_changes
  AFTER UPDATE ON t_scores
  FOR EACH ROW
  EXECUTE FUNCTION trigger_audit_score_change();

-- Create view for audit logs with user information
CREATE OR REPLACE VIEW audit_logs_with_users AS
SELECT 
  al.*,
  up.full_name as user_name,
  up.role as user_role
FROM audit_logs al
LEFT JOIN user_profiles up ON al.user_id = up.id
ORDER BY al.created_at DESC;

-- Grant permissions
GRANT SELECT ON audit_logs_with_users TO authenticated;
GRANT EXECUTE ON FUNCTION log_audit_event TO authenticated;

-- Add comment
COMMENT ON TABLE audit_logs IS 'Comprehensive audit trail for all system activities - retained for 10 years for legal compliance';
