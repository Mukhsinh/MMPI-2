import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { PatientList } from '../../pages/patients/PatientList';
import { PatientProfile } from '../../pages/patients/PatientProfile';

vi.mock('../../contexts/AuthContext', async () => {
  const actual = await vi.importActual('../../contexts/AuthContext');
  return {
    ...actual,
    useAuth: () => ({
      user: { id: '1', email: 'psikiater@example.com', role: 'psikiater' },
      loading: false,
    }),
  };
});

describe('Patient Management - Manajemen Pasien', () => {
  describe('PatientList - Daftar Pasien', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PatientList />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul halaman pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/pasien|patient/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan tabel daftar pasien', async () => {
      await waitFor(() => {
        const table = screen.getByRole('table') || screen.getByRole('list');
        expect(table).toBeInTheDocument();
      });
    });

    it('harus menampilkan kolom nama pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/nama|name/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan kolom tanggal lahir atau umur', async () => {
      await waitFor(() => {
        expect(screen.getByText(/tanggal lahir|umur|age|birth/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan search atau filter pasien', async () => {
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/cari|search/i);
        expect(searchInput).toBeInTheDocument();
      });
    });

    it('harus dapat melakukan pencarian pasien', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const searchInput = screen.getByPlaceholderText(/cari|search/i);
        await user.type(searchInput, 'John Doe');
        expect(searchInput).toHaveValue('John Doe');
      });
    });

    it('harus menampilkan tombol untuk melihat detail pasien', async () => {
      await waitFor(() => {
        const detailButtons = screen.getAllByRole('button', { name: /detail|lihat|view/i });
        expect(detailButtons.length).toBeGreaterThan(0);
      });
    });
  });

  describe('PatientProfile - Profil Pasien', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PatientProfile />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan informasi profil pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/profil|profile|informasi/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan data demografis pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/nama|jenis kelamin|tanggal lahir/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan riwayat tes pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/riwayat|history|tes/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan catatan klinis', async () => {
      await waitFor(() => {
        expect(screen.getByText(/catatan|notes|klinis/i)).toBeInTheDocument();
      });
    });

    it('harus dapat menambah catatan klinis baru', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const addNoteButton = screen.getByRole('button', { name: /tambah.*catatan|add.*note/i });
        expect(addNoteButton).toBeInTheDocument();
        await user.click(addNoteButton);
      });
    });

    it('harus menampilkan grafik perkembangan pasien', async () => {
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });
});
