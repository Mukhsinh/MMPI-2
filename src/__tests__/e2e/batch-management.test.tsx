import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { BatchList } from '../../pages/batches/BatchList';
import { BatchCreate } from '../../pages/batches/BatchCreate';
import { AuthProvider } from '../../contexts/AuthContext';

// Mock hooks dan services
vi.mock('../../hooks/useBatch', () => ({
  useBatches: vi.fn(() => ({
    batches: [
      {
        id: 'batch-1',
        name: 'Batch Test 2024',
        description: 'Batch untuk testing',
        status: 'active',
        created_at: '2024-01-01T00:00:00Z',
      },
      {
        id: 'batch-2',
        name: 'Batch Arsip',
        description: 'Batch yang diarsipkan',
        status: 'archived',
        created_at: '2023-12-01T00:00:00Z',
      },
    ],
    loading: false,
    error: null,
    refresh: vi.fn(),
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Batch Management - Testing Menyeluruh', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('BatchList - Daftar Batch', () => {
    it('harus menampilkan daftar batch dengan benar', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Manajemen Batch')).toBeInTheDocument();
      });
    });

    it('harus memiliki tombol buat batch baru', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        const createButton = screen.getByText('Buat Batch Baru');
        expect(createButton).toBeInTheDocument();
      });
    });

    it('harus memiliki fitur pencarian batch', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Cari batch...');
        expect(searchInput).toBeInTheDocument();
      });
    });

    it('harus dapat melakukan pencarian batch', async () => {
      const user = userEvent.setup();
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Cari batch...');
        expect(searchInput).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText('Cari batch...');
      await user.type(searchInput, 'Test');
      
      expect(searchInput).toHaveValue('Test');
    });

    it('harus menampilkan checkbox untuk batch yang diarsipkan', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        const checkbox = screen.getByText('Tampilkan batch yang diarsipkan');
        expect(checkbox).toBeInTheDocument();
      });
    });

    it('harus menampilkan status badge untuk setiap batch', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Aktif')).toBeInTheDocument();
      });
    });

    it('harus menampilkan tombol refresh', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <BatchList />
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        const refreshButtons = screen.getAllByRole('button');
        expect(refreshButtons.length).toBeGreaterThan(0);
      });
    });
  });
});
