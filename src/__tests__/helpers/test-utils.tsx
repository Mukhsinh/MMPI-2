import type { ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Supabase client
export const mockSupabaseClient = {
  auth: {
    getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    })),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
  })),
};

// Mock AuthContext
export const mockAuthContext = {
  user: null,
  loading: false,
  isAuthenticated: false,
  signIn: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
};

// Custom render with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialRoute?: string;
}

export function renderWithRouter(
  ui: ReactElement,
  { initialRoute = '/', ...renderOptions }: CustomRenderOptions = {}
) {
  window.history.pushState({}, 'Test page', initialRoute);
  
  return render(ui, {
    wrapper: ({ children }) => <BrowserRouter>{children}</BrowserRouter>,
    ...renderOptions,
  });
}

// Mock data generators
export const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  role: 'admin' as const,
  full_name: 'Test User',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const mockPatient = {
  id: 'test-patient-id',
  full_name: 'John Doe',
  date_of_birth: '1990-01-01',
  gender: 'male' as const,
  education_level: 'bachelor',
  occupation: 'Engineer',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const mockBatch = {
  id: 'test-batch-id',
  name: 'Batch Test 2024',
  description: 'Test batch description',
  test_date: new Date().toISOString(),
  status: 'active' as const,
  created_by: 'test-user-id',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const mockTestSession = {
  id: 'test-session-id',
  participant_id: 'test-participant-id',
  batch_id: 'test-batch-id',
  test_type: 'mmpi2' as const,
  status: 'completed' as const,
  started_at: new Date().toISOString(),
  completed_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};
