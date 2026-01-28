import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import {
  logAction,
  logAuthEvent,
  logSensitiveDataAccess,
  getAuditLogs,
} from '../../services/audit.service';
import {
  generateUserId,
  generateEmail,
  generateString,
} from '../../test/generators';

describe('Audit Logging Properties', () => {
  let testUserId: string;
  let testUserEmail: string;

  beforeAll(async () => {
    // Create a test user for audit logging
    testUserEmail = `audit-test-${Date.now()}@test.com`;
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: testUserEmail,
      password: 'TestPassword123!',
      email_confirm: true,
    });

    if (authError || !authData.user) {
      throw new Error('Failed to create test user');
    }

    testUserId = authData.user.id;

    // Create user profile
    await supabase.from('user_profiles').insert({
      id: testUserId,
      full_name: 'Audit Test User',
      role: 'admin',
    });
  });

  afterAll(async () => {
    // Cleanup: Note that audit logs cannot be deleted due to immutability
    // We only clean up the test user
    if (testUserId) {
      await supabase.from('user_profiles').delete().eq('id', testUserId);
      await supabase.auth.admin.deleteUser(testUserId);
    }
  });

  /**
   * Property 58: All actions are logged
   * Feature: mmpi-2-system, Property 58: All actions are logged
   * For any action performed by a user, the system should create an audit log entry
   * Validates: Requirements 12.1, 12.2, 12.3
   */
  it('Property 58: All actions are logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('create', 'read', 'update', 'delete', 'generate', 'submit'),
        fc.constantFrom('user', 'batch', 'participant', 'patient', 'test_session', 'clinical_report'),
        generateString(10, 50),
        async (actionType, resourceType, resourceId) => {
          // Perform action and log it
          await logAction(testUserId, actionType, resourceType, resourceId, {
            test: true,
            timestamp: new Date().toISOString(),
          });

          // Wait a bit for the log to be written
          await new Promise(resolve => setTimeout(resolve, 100));

          // Retrieve audit logs
          const logs = await getAuditLogs({
            userId: testUserId,
            actionType,
            resourceType,
            resourceId,
            limit: 1,
          });

          // Verify the action was logged
          expect(logs.length).toBeGreaterThan(0);
          const log = logs[0];
          expect(log.user_id).toBe(testUserId);
          expect(log.action_type).toBe(actionType);
          expect(log.resource_type).toBe(resourceType);
          expect(log.resource_id).toBe(resourceId);
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 58 (Auth Events): Authentication events are logged
   * Feature: mmpi-2-system, Property 58: All actions are logged
   * For any authentication event, the system should create an audit log entry
   * Validates: Requirements 12.2
   */
  it('Property 58 (Auth Events): Authentication events are logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('login', 'logout', 'login_failed', 'session_expired'),
        generateEmail(),
        async (eventType, email) => {
          // Log auth event
          await logAuthEvent(testUserId, eventType, {
            email,
            test: true,
          });

          // Wait a bit for the log to be written
          await new Promise(resolve => setTimeout(resolve, 100));

          // Retrieve audit logs
          const logs = await getAuditLogs({
            userId: testUserId,
            actionType: `auth_${eventType}`,
            limit: 1,
          });

          // Verify the auth event was logged
          expect(logs.length).toBeGreaterThan(0);
          const log = logs[0];
          expect(log.user_id).toBe(testUserId);
          expect(log.action_type).toBe(`auth_${eventType}`);
          expect(log.resource_type).toBe('auth');
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 58 (Sensitive Data): Sensitive data access is logged
   * Feature: mmpi-2-system, Property 58: All actions are logged
   * For any sensitive data access, the system should create an audit log entry
   * Validates: Requirements 12.3
   */
  it('Property 58 (Sensitive Data): Sensitive data access is logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('patient', 'test_session', 'clinical_report', 'clinical_note'),
        fc.constantFrom('view', 'export', 'print'),
        generateString(10, 50),
        async (resourceType, actionType, resourceId) => {
          // Log sensitive data access
          await logSensitiveDataAccess(
            testUserId,
            resourceType as any,
            resourceId,
            actionType as any,
            {
              test: true,
            }
          );

          // Wait a bit for the log to be written
          await new Promise(resolve => setTimeout(resolve, 100));

          // Retrieve audit logs
          const logs = await getAuditLogs({
            userId: testUserId,
            actionType: `sensitive_${actionType}`,
            resourceType,
            limit: 1,
          });

          // Verify the sensitive access was logged
          expect(logs.length).toBeGreaterThan(0);
          const log = logs[0];
          expect(log.user_id).toBe(testUserId);
          expect(log.action_type).toBe(`sensitive_${actionType}`);
          expect(log.resource_type).toBe(resourceType);
          expect(log.resource_id).toBe(resourceId);
          expect(log.details).toHaveProperty('sensitivity_level', 'high');
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 59: Audit log filtering works correctly
   * Feature: mmpi-2-system, Property 59: Audit log filtering works correctly
   * For any filter criteria, the system should return only audit logs matching those criteria
   * Validates: Requirements 12.4
   */
  it('Property 59: Audit log filtering works correctly', async () => {
    // Create multiple audit logs with different properties
    const testResourceId = `test-resource-${Date.now()}`;
    
    await logAction(testUserId, 'create', 'batch', testResourceId, { test: true });
    await logAction(testUserId, 'update', 'batch', testResourceId, { test: true });
    await logAction(testUserId, 'delete', 'patient', testResourceId, { test: true });

    // Wait for logs to be written
    await new Promise(resolve => setTimeout(resolve, 200));

    // Test filtering by action type
    const createLogs = await getAuditLogs({
      userId: testUserId,
      actionType: 'create',
      resourceId: testResourceId,
    });
    expect(createLogs.every(log => log.action_type === 'create')).toBe(true);

    // Test filtering by resource type
    const batchLogs = await getAuditLogs({
      userId: testUserId,
      resourceType: 'batch',
      resourceId: testResourceId,
    });
    expect(batchLogs.every(log => log.resource_type === 'batch')).toBe(true);

    // Test filtering by resource ID
    const resourceLogs = await getAuditLogs({
      userId: testUserId,
      resourceId: testResourceId,
    });
    expect(resourceLogs.every(log => log.resource_id === testResourceId)).toBe(true);
    expect(resourceLogs.length).toBeGreaterThanOrEqual(3);
  });

  /**
   * Property 59 (Date Range): Audit log date filtering works correctly
   * Feature: mmpi-2-system, Property 59: Audit log filtering works correctly
   * For any date range filter, the system should return only logs within that range
   * Validates: Requirements 12.4
   */
  it('Property 59 (Date Range): Audit log date filtering works correctly', async () => {
    const testResourceId = `test-date-${Date.now()}`;
    
    // Create a log
    await logAction(testUserId, 'create', 'test_session', testResourceId, { test: true });
    await new Promise(resolve => setTimeout(resolve, 100));

    // Get current time
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    // Test date range filtering
    const logsInRange = await getAuditLogs({
      userId: testUserId,
      resourceId: testResourceId,
      startDate: oneHourAgo.toISOString(),
      endDate: oneHourLater.toISOString(),
    });

    expect(logsInRange.length).toBeGreaterThan(0);
    expect(logsInRange.every(log => {
      const logDate = new Date(log.created_at);
      return logDate >= oneHourAgo && logDate <= oneHourLater;
    })).toBe(true);

    // Test filtering with start date only
    const logsAfter = await getAuditLogs({
      userId: testUserId,
      resourceId: testResourceId,
      startDate: oneHourAgo.toISOString(),
    });

    expect(logsAfter.length).toBeGreaterThan(0);
    expect(logsAfter.every(log => new Date(log.created_at) >= oneHourAgo)).toBe(true);
  });

  /**
   * Property 60: Audit logs are immutable
   * Feature: mmpi-2-system, Property 60: Audit logs are immutable
   * For any audit log entry, attempts to modify or delete it should be rejected
   * Validates: Requirements 12.6
   */
  it('Property 60: Audit logs are immutable', async () => {
    // Create an audit log
    const testResourceId = `immutable-test-${Date.now()}`;
    await logAction(testUserId, 'create', 'batch', testResourceId, { test: true });
    await new Promise(resolve => setTimeout(resolve, 100));

    // Get the log
    const logs = await getAuditLogs({
      userId: testUserId,
      resourceId: testResourceId,
      limit: 1,
    });

    expect(logs.length).toBeGreaterThan(0);
    const log = logs[0];

    // Attempt to update the log (should fail)
    const { error: updateError } = await supabase
      .from('audit_logs')
      .update({ action_type: 'modified' })
      .eq('id', log.id);

    expect(updateError).toBeTruthy();
    expect(updateError?.message).toContain('tidak dapat dimodifikasi');

    // Attempt to delete the log (should fail)
    const { error: deleteError } = await supabase
      .from('audit_logs')
      .delete()
      .eq('id', log.id);

    expect(deleteError).toBeTruthy();
    expect(deleteError?.message).toContain('tidak dapat dimodifikasi');

    // Verify the log still exists and is unchanged
    const verifyLogs = await getAuditLogs({
      userId: testUserId,
      resourceId: testResourceId,
      limit: 1,
    });

    expect(verifyLogs.length).toBeGreaterThan(0);
    expect(verifyLogs[0].id).toBe(log.id);
    expect(verifyLogs[0].action_type).toBe('create');
  });

  /**
   * Property 60 (Multiple Attempts): Multiple modification attempts are all rejected
   * Feature: mmpi-2-system, Property 60: Audit logs are immutable
   * For any audit log, multiple attempts to modify it should all be rejected
   * Validates: Requirements 12.6
   */
  it('Property 60 (Multiple Attempts): Multiple modification attempts are all rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.constantFrom('create', 'update', 'delete'), { minLength: 1, maxLength: 5 }),
        async (actionTypes) => {
          // Create an audit log
          const testResourceId = `multi-immutable-${Date.now()}-${Math.random()}`;
          await logAction(testUserId, 'create', 'batch', testResourceId, { test: true });
          await new Promise(resolve => setTimeout(resolve, 100));

          // Get the log
          const logs = await getAuditLogs({
            userId: testUserId,
            resourceId: testResourceId,
            limit: 1,
          });

          if (logs.length === 0) return; // Skip if log not found

          const log = logs[0];
          const originalActionType = log.action_type;

          // Attempt multiple updates
          for (const newActionType of actionTypes) {
            const { error } = await supabase
              .from('audit_logs')
              .update({ action_type: newActionType })
              .eq('id', log.id);

            expect(error).toBeTruthy();
          }

          // Verify the log is still unchanged
          const verifyLogs = await getAuditLogs({
            userId: testUserId,
            resourceId: testResourceId,
            limit: 1,
          });

          expect(verifyLogs.length).toBeGreaterThan(0);
          expect(verifyLogs[0].action_type).toBe(originalActionType);
        }
      ),
      { numRuns: 10 }
    );
  });
});
