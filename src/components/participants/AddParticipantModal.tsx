import { useState } from 'react';
import { FormInput } from '../common/FormInput';
import { FormSelect } from '../common/FormSelect';

interface AddParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ParticipantFormData) => Promise<void>;
  batchId: string;
}

export interface ParticipantFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  gender: 'male' | 'female';
  age: number;
  test_mode: 'online' | 'ljk';
}

export function AddParticipantModal({ isOpen, onClose, onSubmit, batchId }: AddParticipantModalProps) {
  const [formData, setFormData] = useState<ParticipantFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    gender: 'male',
    age: 18,
    test_mode: 'online',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validasi
    if (!formData.name.trim()) {
      setError('Nama peserta harus diisi');
      return;
    }

    if (formData.age < 1 || formData.age > 120) {
      setError('Usia tidak valid');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(formData);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        gender: 'male',
        age: 18,
        test_mode: 'online',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan peserta');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        gender: 'male',
        age: 18,
        test_mode: 'online',
      });
      setError(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal */}
        <div className="relative w-full max-w-md transform overflow-hidden rounded-xl bg-white shadow-xl transition-all dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Tambah Peserta
            </h3>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <span className="material-symbols-outlined !text-[20px]">close</span>
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <FormInput
                label="Nama Lengkap"
                name="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Masukkan nama lengkap"
                required
                disabled={isSubmitting}
              />

              <FormInput
                label="Email (Opsional)"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@example.com"
                disabled={isSubmitting}
              />

              <FormInput
                label="Nomor HP (Opsional)"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
                disabled={isSubmitting}
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Alamat Lengkap (Opsional)
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Masukkan alamat lengkap"
                  disabled={isSubmitting}
                  rows={3}
                  className="block w-full rounded-lg border-slate-300 bg-white text-sm placeholder-slate-400 focus:border-primary focus:ring-primary disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-primary"
                />
              </div>

              <FormSelect
                label="Jenis Kelamin"
                name="gender"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'male' | 'female' })}
                options={[
                  { value: 'male', label: 'Laki-laki' },
                  { value: 'female', label: 'Perempuan' },
                ]}
                required
                disabled={isSubmitting}
              />

              <FormInput
                label="Usia"
                name="age"
                type="number"
                value={formData.age.toString()}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                min={1}
                max={120}
                required
                disabled={isSubmitting}
              />

              <FormSelect
                label="Mode Test"
                name="test_mode"
                value={formData.test_mode}
                onChange={(e) => setFormData({ ...formData, test_mode: e.target.value as 'online' | 'ljk' })}
                options={[
                  { value: 'online', label: 'Online' },
                  { value: 'ljk', label: 'LJK (Lembar Jawaban Komputer)' },
                ]}
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined mr-2 !text-[18px] animate-spin">refresh</span>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined mr-2 !text-[18px]">add</span>
                    Tambah Peserta
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
