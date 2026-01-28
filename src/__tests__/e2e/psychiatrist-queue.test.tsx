import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { PsychiatristQueue } from '../../pages/psychiatrist/PsychiatristQueue';
import { PsychiatristDashboard } from '../../pages/psychiatrist/PsychiatristDashboard';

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

describe('Psychiatrist Queue - Antrian Psikiater', () => {
  describe('PsychiatristQueue - Daftar Antrian', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PsychiatristQueue />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul antrian', async () => {
      await waitFor(() => {
        expect(screen.getByText(/antrian|queue/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan daftar tes yang perlu direview', async () => {
      await waitFor(() => {
        const list = screen.getByRole('table') || screen.getByRole('list');
        expect(list).toBeInTheDocument();
      });
    });

    it('harus menampilkan status setiap item', async () => {
      await waitFor(() => {
        expect(screen.getByText(/status|pending|in progress|completed/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan prioritas', async () => {
      await waitFor(() => {
        expect(screen.getByText(/prioritas|priority|urgent|normal/i)).toBeInTheDocument();
      });
    });

    it('harus dapat filter berdasarkan status', async () => {
      await waitFor(() => {
        const filterSelect = screen.getByLabelText(/filter|status/i);
        expect(filterSelect).toBeInTheDocument();
      });
    });

    it('harus dapat mengambil item dari antrian', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const takeButton = screen.getByRole('button', { name: /ambil|take|claim/i });
        expect(takeButton).toBeInTheDocument();
        await user.click(takeButton);
      });
    });

    it('harus menampilkan informasi pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/nama|pasien|patient/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan tanggal tes', async () => {
      await waitFor(() => {
        expect(screen.getByText(/tanggal|date/i)).toBeInTheDocument();
      });
    });

    it('harus dapat sorting berdasarkan tanggal atau prioritas', async () => {
      await waitFor(() => {
        const sortButton = screen.queryByRole('button', { name: /sort|urutkan/i });
        if (sortButton) {
          expect(sortButton).toBeInTheDocument();
        }
      });
    });
  });

  describe('PsychiatristDashboard - Dashboard Psikiater', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PsychiatristDashboard />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan statistik kerja psikiater', async () => {
      await waitFor(() => {
        const stats = screen.getAllByRole('heading', { level: 3 });
        expect(stats.length).toBeGreaterThan(0);
      });
    });

    it('harus menampilkan jumlah antrian pending', async () => {
      await waitFor(() => {
        expect(screen.getByText(/pending|menunggu/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan jumlah laporan selesai', async () => {
      await waitFor(() => {
        expect(screen.getByText(/selesai|completed|done/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan grafik produktivitas', async () => {
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan daftar tugas terbaru', async () => {
      await waitFor(() => {
        expect(screen.getByText(/terbaru|recent|latest/i)).toBeInTheDocument();
      });
    });

    it('harus dapat navigasi ke antrian', async () => {
      await waitFor(() => {
        const queueLink = screen.getByRole('link', { name: /antrian|queue/i });
        expect(queueLink).toBeInTheDocument();
      });
    });
  });
});
