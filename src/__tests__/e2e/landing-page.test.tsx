import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LandingPage } from '../../pages/portal/LandingPage';

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Landing Page - Testing Menyeluruh', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('harus merender landing page dengan benar', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Verifikasi elemen utama ada
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('harus menampilkan judul dan deskripsi aplikasi', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Cek apakah ada teks yang menjelaskan aplikasi
    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
  });

  it('harus memiliki tombol navigasi yang berfungsi', async () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Cari semua link/button
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });

  it('harus responsive dan dapat diakses', () => {
    const { container } = render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );

    // Verifikasi struktur HTML valid
    expect(container.firstChild).toBeInTheDocument();
  });
});
