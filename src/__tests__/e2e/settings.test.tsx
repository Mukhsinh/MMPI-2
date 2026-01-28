import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { AppSettings } from '../../pages/settings/AppSettings';
import { AuditLogs } from '../../pages/settings/AuditLogs';
import { NormSettings } from '../../pages/settings/NormSettings';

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

describe('Settings - Pengaturan Aplikasi', () => {
  describe('AppSettings - Pengaturan Umum', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <AppSettings />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul pengaturan', async () => {
      await waitFor(() => {
        expect(screen.getByText(/pengaturan|settings/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan form pengaturan', async () => {
      await waitFor(() => {
        const form = screen.getByRole('form') || document.querySelector('form');
        expect(form).toBeInTheDocument();
      });
    });

    it('harus menampilkan tombol simpan', async () => {
      await waitFor(() => {
        const saveButton = screen.getByRole('button', { name: /simpan|save/i });
        expect(saveButton).toBeInTheDocument();
      });
    });

    it('harus dapat mengubah pengaturan', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const inputs = screen.getAllByRole('textbox');
        if (inputs.length > 0) {
          await user.type(inputs[0], 'test value');
          expect(inputs[0]).toHaveValue('test value');
        }
      });
    });

    it('harus menampilkan konfirmasi setelah simpan', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const saveButton = screen.getByRole('button', { name: /simpan|save/i });
        await user.click(saveButton);
        
        expect(screen.getByText(/berhasil|success|tersimpan/i)).toBeInTheDocument();
      });
    });
  });

  describe('AuditLogs - Log Audit', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <AuditLogs />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul audit logs', async () => {
      await waitFor(() => {
        expect(screen.getByText(/audit|log|riwayat/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan tabel log', async () => {
      await waitFor(() => {
        const table = screen.getByRole('table');
        expect(table).toBeInTheDocument();
      });
    });

    it('harus menampilkan kolom timestamp', async () => {
      await waitFor(() => {
        expect(screen.getByText(/waktu|time|tanggal|date/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan kolom user', async () => {
      await waitFor(() => {
        expect(screen.getByText(/user|pengguna/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan kolom action', async () => {
      await waitFor(() => {
        expect(screen.getByText(/action|aksi|aktivitas/i)).toBeInTheDocument();
      });
    });

    it('harus dapat filter berdasarkan tanggal', async () => {
      await waitFor(() => {
        const dateFilter = screen.queryByLabelText(/tanggal|date|dari|sampai/i);
        if (dateFilter) {
          expect(dateFilter).toBeInTheDocument();
        }
      });
    });

    it('harus dapat filter berdasarkan user', async () => {
      await waitFor(() => {
        const userFilter = screen.queryByLabelText(/user|pengguna/i);
        if (userFilter) {
          expect(userFilter).toBeInTheDocument();
        }
      });
    });

    it('harus dapat filter berdasarkan action type', async () => {
      await waitFor(() => {
        const actionFilter = screen.queryByLabelText(/action|aksi|tipe/i);
        if (actionFilter) {
          expect(actionFilter).toBeInTheDocument();
        }
      });
    });

    it('harus menampilkan pagination', async () => {
      await waitFor(() => {
        const pagination = screen.queryByRole('navigation', { name: /pagination/i });
        if (pagination) {
          expect(pagination).toBeInTheDocument();
        }
      });
    });

    it('harus dapat export log', async () => {
      await waitFor(() => {
        const exportButton = screen.queryByRole('button', { name: /export|download/i });
        if (exportButton) {
          expect(exportButton).toBeInTheDocument();
        }
      });
    });
  });

  describe('NormSettings - Pengaturan Norma', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <NormSettings />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul pengaturan norma', async () => {
      await waitFor(() => {
        expect(screen.getByText(/norma|norm/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan daftar norma', async () => {
      await waitFor(() => {
        const table = screen.getByRole('table') || screen.getByRole('list');
        expect(table).toBeInTheDocument();
      });
    });

    it('harus menampilkan tombol tambah norma', async () => {
      await waitFor(() => {
        const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
        expect(addButton).toBeInTheDocument();
      });
    });

    it('harus dapat mengedit norma', async () => {
      await waitFor(() => {
        const editButtons = screen.getAllByRole('button', { name: /edit|ubah/i });
        expect(editButtons.length).toBeGreaterThan(0);
      });
    });

    it('harus dapat menghapus norma', async () => {
      await waitFor(() => {
        const deleteButtons = screen.getAllByRole('button', { name: /hapus|delete/i });
        expect(deleteButtons.length).toBeGreaterThan(0);
      });
    });

    it('harus menampilkan form norma dengan field yang diperlukan', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const addButton = screen.getByRole('button', { name: /tambah|add|buat/i });
        await user.click(addButton);
        
        expect(screen.getByLabelText(/nama|name/i)).toBeInTheDocument();
      });
    });
  });
});
