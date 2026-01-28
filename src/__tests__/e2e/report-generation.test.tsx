import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { ReportList } from '../../pages/reports/ReportList';
import { ClinicalReport } from '../../pages/reports/ClinicalReport';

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

describe('Report Generation - Pembuatan Laporan', () => {
  describe('ReportList - Daftar Laporan', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <ReportList />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan judul halaman laporan', async () => {
      await waitFor(() => {
        expect(screen.getByText(/laporan|report/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan daftar laporan', async () => {
      await waitFor(() => {
        const table = screen.getByRole('table') || screen.getByRole('list');
        expect(table).toBeInTheDocument();
      });
    });

    it('harus menampilkan filter laporan', async () => {
      await waitFor(() => {
        const filterElement = screen.getByText(/filter|cari/i);
        expect(filterElement).toBeInTheDocument();
      });
    });

    it('harus menampilkan status laporan', async () => {
      await waitFor(() => {
        expect(screen.getByText(/status|draft|final/i)).toBeInTheDocument();
      });
    });

    it('harus dapat mengakses detail laporan', async () => {
      await waitFor(() => {
        const viewButtons = screen.getAllByRole('button', { name: /lihat|view|detail/i });
        expect(viewButtons.length).toBeGreaterThan(0);
      });
    });
  });

  describe('ClinicalReport - Laporan Klinis', () => {
    beforeEach(() => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <ClinicalReport />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    it('harus menampilkan informasi pasien', async () => {
      await waitFor(() => {
        expect(screen.getByText(/nama|pasien|patient/i)).toBeInTheDocument();
      });
    });

    it('harus menampilkan psychogram chart', async () => {
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan skor validity scales', async () => {
      await waitFor(() => {
        expect(screen.getByText(/validity|validitas|VRIN|TRIN|F|L|K/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan skor clinical scales', async () => {
      await waitFor(() => {
        expect(screen.getByText(/clinical|klinis|scale|skala/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan interpretasi', async () => {
      await waitFor(() => {
        expect(screen.getByText(/interpretasi|interpretation/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus dapat mengedit interpretasi', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const editButton = screen.getByRole('button', { name: /edit|ubah/i });
        expect(editButton).toBeInTheDocument();
        await user.click(editButton);
      }, { timeout: 5000 });
    });

    it('harus menampilkan tombol export PDF', async () => {
      await waitFor(() => {
        const exportButton = screen.getByRole('button', { name: /export|pdf|download/i });
        expect(exportButton).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus dapat export laporan ke PDF', async () => {
      const user = userEvent.setup();
      await waitFor(async () => {
        const exportButton = screen.getByRole('button', { name: /export|pdf|download/i });
        await user.click(exportButton);
        // Cek apakah ada loading atau konfirmasi
        expect(exportButton).toBeDisabled();
      }, { timeout: 5000 });
    });

    it('harus menampilkan tombol print', async () => {
      await waitFor(() => {
        const printButton = screen.getByRole('button', { name: /print|cetak/i });
        expect(printButton).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan validity assessment', async () => {
      await waitFor(() => {
        expect(screen.getByText(/valid|invalid|assessment/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });

    it('harus menampilkan rekomendasi', async () => {
      await waitFor(() => {
        expect(screen.getByText(/rekomendasi|recommendation|saran/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });
  });
});
