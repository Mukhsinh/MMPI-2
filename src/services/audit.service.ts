import { supabase, getAuthenticatedUser } from '../lib/supabase';

export interface AuditLog {
  id: string;
  created_at: string | null;
  user_id: string | null;
  action_type: string;
  resource_type: string;
  resource_id: string;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
}

export interface CreateAuditLogParams {
  action_type: string;
  resource_type: string;
  resource_id: string;
  details?: any;
  ip_address?: string;
  user_agent?: string;
}

export const auditService = {
  /**
   * Log an audit event
   */
  async logEvent(params: CreateAuditLogParams): Promise<{ data: string | null; error: any }> {
    try {
      const user = await getAuthenticatedUser();
      
      const { data, error } = await supabase.from('audit_logs').insert({
        user_id: user?.id || null,
        action_type: params.action_type,
        resource_type: params.resource_type,
        resource_id: params.resource_id,
        details: params.details || null,
        ip_address: params.ip_address || null,
        user_agent: params.user_agent || navigator.userAgent
      }).select('id').single();

      if (error) throw error;
      return { data: data?.id || null, error: null };
    } catch (error: any) {
      console.error('Error logging audit event:', error);
      return { data: null, error };
    }
  },

  /**
   * Get audit logs with pagination and filters
   */
  async getAuditLogs(params: {
    page?: number;
    limit?: number;
    action_type?: string;
    resource_type?: string;
    user_id?: string;
    from_date?: string;
    to_date?: string;
  } = {}): Promise<{ data: AuditLog[] | null; count: number | null; error: any }> {
    try {
      const page = params.page || 1;
      const limit = params.limit || 25;
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      let query = supabase
        .from('audit_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (params.action_type) {
        query = query.eq('action_type', params.action_type);
      }

      if (params.resource_type) {
        query = query.eq('resource_type', params.resource_type);
      }

      if (params.user_id) {
        query = query.eq('user_id', params.user_id);
      }

      if (params.from_date) {
        query = query.gte('created_at', params.from_date);
      }

      if (params.to_date) {
        query = query.lte('created_at', params.to_date);
      }

      const { data, error, count } = await query;

      if (error) throw error;
      return { data, count, error: null };
    } catch (error: any) {
      console.error('Error fetching audit logs:', error);
      return { data: null, count: null, error };
    }
  },

  /**
   * Get audit logs for a specific resource
   */
  async getResourceAuditLogs(
    resourceType: string,
    resourceId: string
  ): Promise<{ data: AuditLog[] | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('resource_type', resourceType)
        .eq('resource_id', resourceId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error fetching resource audit logs:', error);
      return { data: null, error };
    }
  },

  /**
   * Get audit statistics
   */
  async getAuditStats(params: {
    from_date?: string;
    to_date?: string;
  } = {}): Promise<{ data: any | null; error: any }> {
    try {
      let query = supabase
        .from('audit_logs')
        .select('action_type, created_at');

      if (params.from_date) {
        query = query.gte('created_at', params.from_date);
      }

      if (params.to_date) {
        query = query.lte('created_at', params.to_date);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Calculate statistics
      const stats = {
        total: data?.length || 0,
        by_action_type: {} as Record<string, number>,
        by_date: {} as Record<string, number>
      };

      data?.forEach(log => {
        // Count by action type
        stats.by_action_type[log.action_type] = (stats.by_action_type[log.action_type] || 0) + 1;

        // Count by date
        if (log.created_at) {
          const date = new Date(log.created_at).toISOString().split('T')[0];
          stats.by_date[date] = (stats.by_date[date] || 0) + 1;
        }
      });

      return { data: stats, error: null };
    } catch (error: any) {
      console.error('Error fetching audit stats:', error);
      return { data: null, error };
    }
  },

  /**
   * Export audit logs to CSV
   */
  async exportAuditLogs(params: {
    action_type?: string;
    from_date?: string;
    to_date?: string;
  } = {}): Promise<{ data: string | null; error: any }> {
    try {
      const { data: logs, error } = await this.getAuditLogs({
        ...params,
        limit: 10000 // Large limit for export
      });

      if (error) throw error;
      if (!logs || logs.length === 0) {
        throw new Error('Tidak ada data untuk diekspor');
      }

      // Convert to CSV
      const headers = ['Timestamp', 'User ID', 'Action Type', 'Resource Type', 'Resource ID', 'Details', 'IP Address'];
      const csvRows = [headers.join(',')];

      logs.forEach(log => {
        const row = [
          log.created_at || '',
          log.user_id || '',
          log.action_type,
          log.resource_type,
          log.resource_id,
          JSON.stringify(log.details || {}),
          log.ip_address || ''
        ];
        csvRows.push(row.map(field => `"${field}"`).join(','));
      });

      const csv = csvRows.join('\n');
      return { data: csv, error: null };
    } catch (error: any) {
      console.error('Error exporting audit logs:', error);
      return { data: null, error };
    }
  }
};

/**
 * Log authentication events
 */
export async function logAuthEvent(
  userId: string | null,
  actionType: string,
  details?: any
): Promise<void> {
  try {
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action_type: actionType,
      resource_type: 'auth',
      resource_id: userId || 'anonymous',
      details,
      user_agent: navigator.userAgent
    });
  } catch (error) {
    console.error('Error logging auth event:', error);
  }
}

/**
 * Log general actions
 */
export async function logAction(
  userId: string,
  actionType: string,
  resourceType: string,
  resourceId: string,
  details?: any
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: actionType,
      resource_type: resourceType,
      resource_id: resourceId,
      details
    });
  } catch (error) {
    console.error('Error logging action:', error);
  }
}

/**
 * Log sensitive data access
 */
export async function logSensitiveDataAccess(
  userId: string,
  resourceType: string,
  resourceId: string,
  accessType: string,
  details?: any
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: `${accessType}_sensitive_data`,
      resource_type: resourceType,
      resource_id: resourceId,
      details
    });
  } catch (error) {
    console.error('Error logging sensitive data access:', error);
  }
}

/**
 * Log patient access
 */
export async function logPatientAccess(
  userId: string,
  patientId: string,
  accessType: string
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: `patient_${accessType}`,
      resource_type: 'patient',
      resource_id: patientId,
      details: { access_type: accessType }
    });
  } catch (error) {
    console.error('Error logging patient access:', error);
  }
}

/**
 * Log patient modification
 */
export async function logPatientModification(
  userId: string,
  patientId: string,
  modificationType: string,
  details?: any
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: `patient_${modificationType}`,
      resource_type: 'patient',
      resource_id: patientId,
      details
    });
  } catch (error) {
    console.error('Error logging patient modification:', error);
  }
}

/**
 * Log clinical note added
 */
export async function logClinicalNoteAdded(
  userId: string,
  patientId: string,
  noteId: string
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: 'clinical_note_added',
      resource_type: 'patient',
      resource_id: patientId,
      details: { note_id: noteId }
    });
  } catch (error) {
    console.error('Error logging clinical note:', error);
  }
}

/**
 * Log test linked to patient
 */
export async function logTestLinkedToPatient(
  userId: string,
  patientId: string,
  testSessionId: string
): Promise<void> {
  try {
    await auditService.logEvent({
      action_type: 'test_linked_to_patient',
      resource_type: 'patient',
      resource_id: patientId,
      details: { test_session_id: testSessionId }
    });
  } catch (error) {
    console.error('Error logging test link:', error);
  }
}
