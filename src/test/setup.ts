import { expect, afterEach, vi, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Create a mock database for testing
const mockDatabase = {
  batches: new Map(),
  participants: new Map(),
  users: new Map(),
};

// Mock Supabase client with proper method chaining
vi.mock('../lib/supabase', () => {
  const createMockQueryBuilder = (tableName: string) => {
    let currentQuery: any = {
      filters: {},
      orderBy: null,
    };

    const builder = {
      select: vi.fn((columns = '*') => {
        currentQuery.select = columns;
        return builder;
      }),
      insert: vi.fn((data) => {
        currentQuery.insertData = Array.isArray(data) ? data : [data];
        return builder;
      }),
      update: vi.fn((data) => {
        currentQuery.updateData = data;
        return builder;
      }),
      delete: vi.fn(() => {
        currentQuery.delete = true;
        return builder;
      }),
      eq: vi.fn((column, value) => {
        currentQuery.filters[column] = value;
        return builder;
      }),
      neq: vi.fn((column, value) => {
        currentQuery.filters[`${column}_neq`] = value;
        return builder;
      }),
      order: vi.fn((column, options) => {
        currentQuery.orderBy = { column, ...options };
        return builder;
      }),
      single: vi.fn(async () => {
        // Handle insert
        if (currentQuery.insertData) {
          const newItem = {
            ...currentQuery.insertData[0],
            id: `${tableName}-${Date.now()}-${Math.random()}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          mockDatabase[tableName as keyof typeof mockDatabase]?.set(newItem.id, newItem);
          return { data: newItem, error: null };
        }

        // Handle select with filters
        const items = Array.from(mockDatabase[tableName as keyof typeof mockDatabase]?.values() || []);
        const filtered = items.filter((item: any) => {
          return Object.entries(currentQuery.filters).every(([key, value]) => {
            if (key.endsWith('_neq')) {
              const actualKey = key.replace('_neq', '');
              return item[actualKey] !== value;
            }
            return item[key] === value;
          });
        });

        if (filtered.length === 0) {
          return { data: null, error: { message: 'Not found' } };
        }

        return { data: filtered[0], error: null };
      }),
      then: vi.fn(async (resolve) => {
        // Handle insert
        if (currentQuery.insertData) {
          const newItems = currentQuery.insertData.map((item: any) => ({
            ...item,
            id: `${tableName}-${Date.now()}-${Math.random()}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }));
          newItems.forEach((item: any) => {
            mockDatabase[tableName as keyof typeof mockDatabase]?.set(item.id, item);
          });
          return resolve({ data: newItems, error: null });
        }

        // Handle update
        if (currentQuery.updateData) {
          const items = Array.from(mockDatabase[tableName as keyof typeof mockDatabase]?.values() || []);
          const filtered = items.filter((item: any) => {
            return Object.entries(currentQuery.filters).every(([key, value]) => item[key] === value);
          });
          filtered.forEach((item: any) => {
            Object.assign(item, currentQuery.updateData);
            mockDatabase[tableName as keyof typeof mockDatabase]?.set(item.id, item);
          });
          return resolve({ error: null });
        }

        // Handle delete
        if (currentQuery.delete) {
          const items = Array.from(mockDatabase[tableName as keyof typeof mockDatabase]?.entries() || []);
          items.forEach(([id, item]: [string, any]) => {
            const matches = Object.entries(currentQuery.filters).every(([key, value]) => item[key] === value);
            if (matches) {
              mockDatabase[tableName as keyof typeof mockDatabase]?.delete(id);
            }
          });
          return resolve({ error: null });
        }

        // Handle select
        const items = Array.from(mockDatabase[tableName as keyof typeof mockDatabase]?.values() || []);
        let filtered = items.filter((item: any) => {
          return Object.entries(currentQuery.filters).every(([key, value]) => {
            if (key.endsWith('_neq')) {
              const actualKey = key.replace('_neq', '');
              return item[actualKey] !== value;
            }
            return item[key] === value;
          });
        });

        if (currentQuery.orderBy) {
          filtered.sort((a: any, b: any) => {
            const aVal = a[currentQuery.orderBy.column];
            const bVal = b[currentQuery.orderBy.column];
            if (currentQuery.orderBy.ascending) {
              return aVal > bVal ? 1 : -1;
            }
            return aVal < bVal ? 1 : -1;
          });
        }

        return resolve({ data: filtered, error: null });
      }),
    };

    return builder;
  };

  return {
    supabase: {
      auth: {
        getSession: vi.fn(() => Promise.resolve({
          data: {
            session: {
              user: {
                id: 'test-user-id',
                email: 'test@example.com',
              },
            },
          },
          error: null,
        })),
        getUser: vi.fn(() => Promise.resolve({
          data: {
            user: {
              id: 'test-user-id',
              email: 'test@example.com',
            },
          },
          error: null,
        })),
        onAuthStateChange: vi.fn(() => ({
          data: { subscription: { unsubscribe: vi.fn() } },
        })),
        signInWithPassword: vi.fn(),
        signOut: vi.fn(),
      },
      from: vi.fn((tableName: string) => createMockQueryBuilder(tableName)),
    },
  };
});

// Reset mock database before each test
beforeEach(() => {
  mockDatabase.batches.clear();
  mockDatabase.participants.clear();
  mockDatabase.users.clear();
});
