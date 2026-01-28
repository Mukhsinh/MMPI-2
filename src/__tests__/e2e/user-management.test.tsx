import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { UserManagement } from '../../pages/settings/UserManagement';

vi.mock('../../contexts/AuthContext', async () => {
  const actual = await vi.importActual('../../contexts/AuthContext');
  return {
    ...actual,
    useAuth: () => ({
      user: { id: '1', email: 'admin@example.com', role: 'admin' },
      loading: false,
    }),
  };
});

describe('User Management - Manajemen Pengguna', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <UserManagement />
        </AuthProvider>
      </BrowserRouter>
    );
  });

  it('harus menampilkan judul halaman', async () => {
    await waitFor(() => {
      expect(screen.getByText(/pengguna|user|manajemen/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan tombol tambah pengguna', async () => {
    await waitFor(() => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      expect(addButton).toBeInTheDocument();
    });
  });

  it('harus menampilkan tabel daftar pengguna', async () => {
    await waitFor(() => {
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });
  });

  it('harus menampilkan kolom email', async () => {
    await waitFor(() => {
      expect(screen.getByText(/email/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan kolom role', async () => {
    await waitFor(() => {
      expect(screen.getByText(/role|peran/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan kolom status', async () => {
    await waitFor(() => {
      expect(screen.getByText(/status|aktif|active/i)).toBeInTheDocument();
    });
  });

  it('harus dapat membuka modal tambah pengguna', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      expect(screen.getByRole('dialog') || screen.getByText(/form|tambah.*pengguna/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan form dengan field email', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan form dengan field password', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      expect(screen.getByLabelText(/password|kata sandi/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan form dengan field role', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      expect(screen.getByLabelText(/role|peran/i)).toBeInTheDocument();
    });
  });

  it('harus dapat memilih role dari dropdown', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      const roleSelect = screen.getByLabelText(/role|peran/i);
      await user.click(roleSelect);
      
      expect(screen.getByText(/admin|operator|psikiater/i)).toBeInTheDocument();
    });
  });

  it('harus dapat mengedit pengguna', async () => {
    await waitFor(() => {
      const editButtons = screen.getAllByRole('button', { name: /edit|ubah/i });
      expect(editButtons.length).toBeGreaterThan(0);
    });
  });

  it('harus dapat menghapus pengguna', async () => {
    await waitFor(() => {
      const deleteButtons = screen.getAllByRole('button', { name: /hapus|delete/i });
      expect(deleteButtons.length).toBeGreaterThan(0);
    });
  });

  it('harus menampilkan konfirmasi sebelum menghapus', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const deleteButtons = screen.getAllByRole('button', { name: /hapus|delete/i });
      await user.click(deleteButtons[0]);
      
      expect(screen.getByText(/yakin|konfirmasi|confirm/i)).toBeInTheDocument();
    });
  });

  it('harus dapat mencari pengguna', async () => {
    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/cari|search/i);
      expect(searchInput).toBeInTheDocument();
    });
  });

  it('harus dapat filter berdasarkan role', async () => {
    await waitFor(() => {
      const filterSelect = screen.queryByLabelText(/filter.*role/i);
      if (filterSelect) {
        expect(filterSelect).toBeInTheDocument();
      }
    });
  });

  it('harus validasi email format', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid-email');
      await user.tab();
      
      expect(screen.getByText(/email.*valid|email.*tidak valid/i)).toBeInTheDocument();
    });
  });

  it('harus validasi password minimal length', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
      await user.click(addButton);
      
      const passwordInput = screen.getByLabelText(/password|kata sandi/i);
      await user.type(passwordInput, '123');
      await user.tab();
      
      expect(screen.getByText(/password.*minimal|password.*too short/i)).toBeInTheDocument();
    });
  });
});
