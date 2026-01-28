import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

// Test komponen-komponen UI dasar
describe('Komponen UI Dasar', () => {
  describe('FormInput', () => {
    it('harus render input dengan label', async () => {
      const { FormInput } = await import('../../components/common/FormInput');
      
      render(
        <FormInput
          label="Nama"
          name="name"
          value=""
          onChange={() => {}}
        />
      );
      
      expect(screen.getByLabelText(/nama/i)).toBeInTheDocument();
    });

    it('harus menampilkan error message', async () => {
      const { FormInput } = await import('../../components/common/FormInput');
      
      render(
        <FormInput
          label="Email"
          name="email"
          value=""
          onChange={() => {}}
          error="Email wajib diisi"
        />
      );
      
      expect(screen.getByText(/email wajib diisi/i)).toBeInTheDocument();
    });

    it('harus dapat diisi dengan nilai', async () => {
      const { FormInput } = await import('../../components/common/FormInput');
      const handleChange = vi.fn();
      const user = userEvent.setup();
      
      render(
        <FormInput
          label="Nama"
          name="name"
          value=""
          onChange={handleChange}
        />
      );
      
      const input = screen.getByLabelText(/nama/i);
      await user.type(input, 'Test');
      
      expect(handleChange).toHaveBeenCalled();
    });
  });

  describe('FormSelect', () => {
    it('harus render select dengan options', async () => {
      const { FormSelect } = await import('../../components/common/FormSelect');
      
      const options = [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
      ];
      
      render(
        <FormSelect
          label="Pilihan"
          name="choice"
          value=""
          onChange={() => {}}
          options={options}
        />
      );
      
      expect(screen.getByLabelText(/pilihan/i)).toBeInTheDocument();
    });

    it('harus dapat memilih option', async () => {
      const { FormSelect } = await import('../../components/common/FormSelect');
      const handleChange = vi.fn();
      const user = userEvent.setup();
      
      const options = [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
      ];
      
      render(
        <FormSelect
          label="Pilihan"
          name="choice"
          value=""
          onChange={handleChange}
          options={options}
        />
      );
      
      const select = screen.getByLabelText(/pilihan/i);
      await user.selectOptions(select, 'option1');
      
      expect(handleChange).toHaveBeenCalled();
    });
  });

  describe('FormTextarea', () => {
    it('harus render textarea dengan label', async () => {
      const { FormTextarea } = await import('../../components/common/FormTextarea');
      
      render(
        <FormTextarea
          label="Deskripsi"
          name="description"
          value=""
          onChange={() => {}}
        />
      );
      
      expect(screen.getByLabelText(/deskripsi/i)).toBeInTheDocument();
    });

    it('harus dapat diisi dengan teks panjang', async () => {
      const { FormTextarea } = await import('../../components/common/FormTextarea');
      const handleChange = vi.fn();
      const user = userEvent.setup();
      
      render(
        <FormTextarea
          label="Catatan"
          name="notes"
          value=""
          onChange={handleChange}
        />
      );
      
      const textarea = screen.getByLabelText(/catatan/i);
      await user.type(textarea, 'Ini adalah catatan panjang untuk testing');
      
      expect(handleChange).toHaveBeenCalled();
    });
  });

  describe('LoadingSpinner', () => {
    it('harus menampilkan spinner', async () => {
      const { LoadingSpinner } = await import('../../components/common/LoadingSpinner');
      
      const { container } = render(<LoadingSpinner />);
      
      expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    });
  });

  describe('ErrorModal', () => {
    it('harus menampilkan pesan error', async () => {
      const { ErrorModal } = await import('../../components/common/ErrorModal');
      
      render(
        <ErrorModal
          isOpen={true}
          onClose={() => {}}
          title="Error"
          message="Terjadi kesalahan"
        />
      );
      
      expect(screen.getByText(/terjadi kesalahan/i)).toBeInTheDocument();
    });

    it('harus dapat ditutup', async () => {
      const { ErrorModal } = await import('../../components/common/ErrorModal');
      const handleClose = vi.fn();
      const user = userEvent.setup();
      
      render(
        <ErrorModal
          isOpen={true}
          onClose={handleClose}
          title="Error"
          message="Terjadi kesalahan"
        />
      );
      
      const closeButton = screen.getByRole('button', { name: /tutup|close/i });
      await user.click(closeButton);
      
      expect(handleClose).toHaveBeenCalled();
    });
  });

  describe('Toast', () => {
    it('harus menampilkan notifikasi success', async () => {
      const { Toast } = await import('../../components/common/Toast');
      
      render(
        <Toast
          message="Berhasil menyimpan data"
          type="success"
          isVisible={true}
          onClose={() => {}}
        />
      );
      
      expect(screen.getByText(/berhasil menyimpan data/i)).toBeInTheDocument();
    });

    it('harus menampilkan notifikasi error', async () => {
      const { Toast } = await import('../../components/common/Toast');
      
      render(
        <Toast
          message="Gagal menyimpan data"
          type="error"
          isVisible={true}
          onClose={() => {}}
        />
      );
      
      expect(screen.getByText(/gagal menyimpan data/i)).toBeInTheDocument();
    });
  });
});
