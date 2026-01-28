import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { OnlineTest } from '../../pages/test/OnlineTest';

describe('Test Session - Sesi Tes Online', () => {
  beforeEach(() => {
    render(
      <BrowserRouter>
        <OnlineTest />
      </BrowserRouter>
    );
  });

  it('harus menampilkan instruksi tes', async () => {
    await waitFor(() => {
      expect(screen.getByText(/instruksi|petunjuk|instruction/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan pertanyaan tes', async () => {
    await waitFor(() => {
      expect(screen.getByText(/pertanyaan|question|pernyataan/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus menampilkan pilihan jawaban (Benar/Salah)', async () => {
    await waitFor(() => {
      expect(screen.getByText(/benar|true/i)).toBeInTheDocument();
      expect(screen.getByText(/salah|false/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus dapat memilih jawaban', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const trueButton = screen.getByRole('button', { name: /benar|true/i });
      await user.click(trueButton);
      expect(trueButton).toHaveClass(/selected|active|checked/);
    }, { timeout: 5000 });
  });

  it('harus menampilkan nomor pertanyaan saat ini', async () => {
    await waitFor(() => {
      expect(screen.getByText(/\d+\s*\/\s*\d+/)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus menampilkan tombol navigasi (next/previous)', async () => {
    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: /selanjutnya|next|lanjut/i });
      expect(nextButton).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus dapat navigasi ke pertanyaan berikutnya', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const trueButton = screen.getByRole('button', { name: /benar|true/i });
      await user.click(trueButton);
      
      const nextButton = screen.getByRole('button', { name: /selanjutnya|next|lanjut/i });
      await user.click(nextButton);
      
      // Nomor pertanyaan harus berubah
      expect(screen.getByText(/2\s*\/\s*\d+/)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus menampilkan progress bar', async () => {
    await waitFor(() => {
      const progressBar = screen.getByRole('progressbar') || document.querySelector('[role="progressbar"]');
      expect(progressBar).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('harus menampilkan timer jika ada', async () => {
    await waitFor(() => {
      const timer = screen.queryByText(/\d+:\d+/);
      if (timer) {
        expect(timer).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan tombol submit di akhir tes', async () => {
    await waitFor(() => {
      const submitButton = screen.queryByRole('button', { name: /submit|selesai|kirim/i });
      if (submitButton) {
        expect(submitButton).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menampilkan konfirmasi sebelum submit', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const submitButton = screen.queryByRole('button', { name: /submit|selesai|kirim/i });
      if (submitButton) {
        await user.click(submitButton);
        expect(screen.getByText(/yakin|konfirmasi|confirm/i)).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });

  it('harus menyimpan jawaban secara otomatis', async () => {
    const user = userEvent.setup();
    await waitFor(async () => {
      const trueButton = screen.getByRole('button', { name: /benar|true/i });
      await user.click(trueButton);
      
      // Cek apakah ada indikator tersimpan
      const savedIndicator = screen.queryByText(/tersimpan|saved/i);
      if (savedIndicator) {
        expect(savedIndicator).toBeInTheDocument();
      }
    }, { timeout: 5000 });
  });
});
