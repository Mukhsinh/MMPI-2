import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { Login } from '../../pages/auth/Login';

describe('Login Page - Halaman Login', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </BrowserRouter>
    );
  });

  it('harus menampilkan form login', () => {
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password|kata sandi/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login|masuk/i })).toBeInTheDocument();
  });

  it('harus menampilkan error jika email kosong', async () => {
    const user = userEvent.setup();
    const submitButton = screen.getByRole('button', { name: /login|masuk/i });
    
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/email.*required|email.*wajib/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan error jika password kosong', async () => {
    const user = userEvent.setup();
    const emailInput = screen.getByLabelText(/email/i);
    const submitButton = screen.getByRole('button', { name: /login|masuk/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/password.*required|kata sandi.*wajib/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan error jika email tidak valid', async () => {
    const user = userEvent.setup();
    const emailInput = screen.getByLabelText(/email/i);
    
    await user.type(emailInput, 'invalid-email');
    await user.tab();
    
    await waitFor(() => {
      expect(screen.getByText(/email.*valid|email.*tidak valid/i)).toBeInTheDocument();
    });
  });

  it('harus dapat mengisi form dan submit', async () => {
    const user = userEvent.setup();
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password|kata sandi/i);
    const submitButton = screen.getByRole('button', { name: /login|masuk/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);
    
    expect(emailInput).toHaveValue('test@example.com');
    expect(passwordInput).toHaveValue('password123');
  });

  it('harus menampilkan loading state saat submit', async () => {
    const user = userEvent.setup();
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password|kata sandi/i);
    const submitButton = screen.getByRole('button', { name: /login|masuk/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);
    
    expect(submitButton).toBeDisabled();
  });
});
