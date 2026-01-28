import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LoginForm } from '../../components/auth/LoginForm';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { RoleGuard } from '../../components/auth/RoleGuard';
import { AuthProvider } from '../../contexts/AuthContext';

// Mock useAuth hook
const mockSignIn = vi.fn();
const mockSignOut = vi.fn();
const mockUseAuth = {
  user: null,
  session: null,
  loading: false,
  signIn: mockSignIn,
  signOut: mockSignOut,
  isAuthenticated: false,
  hasRole: vi.fn(() => false),
};

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth,
}));

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Navigate: ({ to }: { to: string }) => <div>Navigate to {to}</div>,
  };
});

describe('LoginForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render login form', () => {
    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    expect(screen.getByText('Sistem MMPI-2')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /masuk/i })).toBeInTheDocument();
  });

  it('should handle form submission with valid credentials', async () => {
    mockSignIn.mockResolvedValueOnce(undefined);

    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /masuk/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('should display error message on login failure', async () => {
    mockSignIn.mockRejectedValueOnce(new Error('Invalid credentials'));

    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /masuk/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrong' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('should disable submit button while loading', async () => {
    mockSignIn.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /masuk/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText('Memproses...')).toBeInTheDocument();
  });
});

describe('ProtectedRoute Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when authenticated', () => {
    mockUseAuth.isAuthenticated = true;
    mockUseAuth.loading = false;

    render(
      <BrowserRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should redirect to login when not authenticated', () => {
    mockUseAuth.isAuthenticated = false;
    mockUseAuth.loading = false;

    render(
      <BrowserRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Navigate to /login')).toBeInTheDocument();
  });

  it('should show loading spinner while checking auth', () => {
    mockUseAuth.isAuthenticated = false;
    mockUseAuth.loading = true;

    render(
      <BrowserRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </BrowserRouter>
    );

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });
});

describe('RoleGuard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.user = {
      id: '123',
      email: 'test@example.com',
      full_name: 'Test User',
      role: 'operator',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockUseAuth.isAuthenticated = true;
    mockUseAuth.loading = false;
  });

  it('should render children when user has allowed role', () => {
    mockUseAuth.hasRole = vi.fn(() => true);

    render(
      <BrowserRouter>
        <RoleGuard allowedRoles={['operator', 'admin']}>
          <div>Role Protected Content</div>
        </RoleGuard>
      </BrowserRouter>
    );

    expect(screen.getByText('Role Protected Content')).toBeInTheDocument();
  });

  it('should show access denied when user lacks required role', () => {
    mockUseAuth.hasRole = vi.fn(() => false);

    render(
      <BrowserRouter>
        <RoleGuard allowedRoles={['admin']}>
          <div>Admin Only Content</div>
        </RoleGuard>
      </BrowserRouter>
    );

    expect(screen.getByText('Akses Ditolak')).toBeInTheDocument();
    expect(screen.queryByText('Admin Only Content')).not.toBeInTheDocument();
  });

  it('should render fallback when provided and role check fails', () => {
    mockUseAuth.hasRole = vi.fn(() => false);

    render(
      <BrowserRouter>
        <RoleGuard 
          allowedRoles={['admin']} 
          fallback={<div>Custom Fallback</div>}
        >
          <div>Admin Only Content</div>
        </RoleGuard>
      </BrowserRouter>
    );

    expect(screen.getByText('Custom Fallback')).toBeInTheDocument();
    expect(screen.queryByText('Admin Only Content')).not.toBeInTheDocument();
  });

  it('should redirect to login when user is not authenticated', () => {
    mockUseAuth.user = null;
    mockUseAuth.isAuthenticated = false;

    render(
      <BrowserRouter>
        <RoleGuard allowedRoles={['operator']}>
          <div>Protected Content</div>
        </RoleGuard>
      </BrowserRouter>
    );

    expect(screen.getByText('Navigate to /login')).toBeInTheDocument();
  });
});
