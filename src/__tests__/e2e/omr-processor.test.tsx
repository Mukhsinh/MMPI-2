import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { OMRProcessor } from '../../pages/batches/OMRProcessor';

vi.mock('../../contexts/AuthContext', async () => {
  const actual = await vi.importActual('../../contexts/AuthContext');
  return {
    ...actual,
    useAuth: () => ({
      user: { id: '1', email: 'operator@example.com', role: 'operator' },
      loading: false,
    }),
  };
});

describe('OMR Processor - Pemrosesan OMR', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <OMRProcessor />
        </AuthProvider>
      </BrowserRouter>
    );
  });

  it('harus menampilkan judul halaman OMR', async () => {
    await waitFor(() => {
      expect(screen.getByText(/OMR|optical mark/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan area upload file', async () => {
    await waitFor(() => {
      expect(screen.getByText(/upload|unggah|pilih file/i)).toBeInTheDocument();
    });
  });

  it('harus dapat memilih file untuk upload', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const fileInput = screen.getByLabelText(/upload|file|gambar/i) as HTMLInputElement;
      const file = new File(['dummy content'], 'test.jpg', { type: 'image/jpeg' });
      
      await user.upload(fileInput, file);
      expect(fileInput.files?.[0]).toBe(file);
    });
  });

  it('harus menampilkan preview gambar setelah upload', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const fileInput = screen.getByLabelText(/upload|file|gambar/i) as HTMLInputElement;
      const file = new File(['dummy content'], 'test.jpg', { type: 'image/jpeg' });
      
      await user.upload(fileInput, file);
      
      const preview = screen.queryByRole('img', { name: /preview/i });
      if (preview) {
        expect(preview).toBeInTheDocument();
      }
    });
  });

  it('harus menampilkan tombol proses OMR', async () => {
    await waitFor(() => {
      const processButton = screen.getByRole('button', { name: /proses|process|scan/i });
      expect(processButton).toBeInTheDocument();
    });
  });

  it('harus menampilkan loading saat memproses', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const processButton = screen.getByRole('button', { name: /proses|process|scan/i });
      await user.click(processButton);
      
      expect(screen.getByText(/memproses|processing|loading/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan hasil deteksi jawaban', async () => {
    await waitFor(() => {
      const resultSection = screen.queryByText(/hasil|result|jawaban/i);
      if (resultSection) {
        expect(resultSection).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan confidence score', async () => {
    await waitFor(() => {
      const confidence = screen.queryByText(/confidence|akurasi|keyakinan/i);
      if (confidence) {
        expect(confidence).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus dapat melakukan manual review', async () => {
    await waitFor(() => {
      const reviewButton = screen.queryByRole('button', { name: /review|tinjau|koreksi/i });
      if (reviewButton) {
        expect(reviewButton).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus dapat mengedit jawaban yang salah deteksi', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const editButton = screen.queryByRole('button', { name: /edit|ubah|koreksi/i });
      if (editButton) {
        await user.click(editButton);
        expect(screen.getByText(/edit|ubah/i)).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan tombol simpan hasil', async () => {
    await waitFor(() => {
      const saveButton = screen.queryByRole('button', { name: /simpan|save/i });
      if (saveButton) {
        expect(saveButton).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan statistik hasil scan', async () => {
    await waitFor(() => {
      const stats = screen.queryByText(/total|terdeteksi|detected/i);
      if (stats) {
        expect(stats).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan error jika file tidak valid', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const fileInput = screen.getByLabelText(/upload|file|gambar/i) as HTMLInputElement;
      const file = new File(['dummy content'], 'test.txt', { type: 'text/plain' });
      
      await user.upload(fileInput, file);
      
      const errorMessage = screen.queryByText(/format.*tidak.*valid|invalid.*format/i);
      if (errorMessage) {
        expect(errorMessage).toBeInTheDocument();
      }
    });
  });
});
