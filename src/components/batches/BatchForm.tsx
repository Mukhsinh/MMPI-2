import { useState } from 'react';
import { FormInput } from '../common/FormInput';
import { FormTextarea } from '../common/FormTextarea';
import { validators, validateBatchData } from '../../utils/validation';
import type { CreateBatchData } from '../../services/batch.service';

interface BatchFormProps {
  onSubmit: (data: CreateBatchData) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<CreateBatchData>;
}

export function BatchForm({ onSubmit, onCancel, initialData }: BatchFormProps) {
  const [formData, setFormData] = useState<CreateBatchData>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    start_date: initialData?.start_date || '',
    end_date: initialData?.end_date || '',
    test_type: initialData?.test_type || 'mmpi2',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateField = (field: keyof CreateBatchData, value: string) => {
    const errors: Record<string, string> = {};

    switch (field) {
      case 'name':
        const nameError = validators.compose(
          validators.required('Nama batch harus diisi'),
          validators.minLength(3, 'Nama batch minimal 3 karakter')
        )(value);
        if (nameError) errors.name = nameError;
        break;
      
      case 'start_date':
        const startError = validators.required('Tanggal mulai harus diisi')(value);
        if (startError) errors.start_date = startError;
        break;
      
      case 'end_date':
        const endError = validators.required('Tanggal selesai harus diisi')(value);
        if (endError) {
          errors.end_date = endError;
        } else if (formData.start_date && new Date(value) < new Date(formData.start_date)) {
          errors.end_date = 'Tanggal selesai harus setelah tanggal mulai';
        }
        break;
    }

    setFieldErrors(prev => ({ ...prev, ...errors }));
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const validation = validateBatchData(formData);
    if (!validation.valid) {
      const errors: Record<string, string> = {};
      validation.errors.forEach(err => {
        if (err.field) {
          errors[err.field] = err.message;
        }
      });
      setFieldErrors(errors);
      setError('Mohon perbaiki kesalahan pada form');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setFieldErrors({});
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan batch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <FormInput
        label="Nama Batch"
        type="text"
        value={formData.name}
        onChange={(e) => {
          setFormData({ ...formData, name: e.target.value });
          validateField('name', e.target.value);
        }}
        error={fieldErrors.name}
        placeholder="Contoh: Seleksi Polri Batch 2024"
        required
        validate={validators.compose(
          validators.required('Nama batch harus diisi'),
          validators.minLength(3, 'Nama batch minimal 3 karakter')
        )}
      />

      <FormTextarea
        label="Deskripsi"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Deskripsi batch (opsional)"
        rows={3}
        maxLength={500}
        showCharCount
        helperText="Deskripsi singkat tentang batch ini"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormInput
          label="Tanggal Mulai"
          type="date"
          value={formData.start_date}
          onChange={(e) => {
            setFormData({ ...formData, start_date: e.target.value });
            validateField('start_date', e.target.value);
            // Re-validate end_date if it exists
            if (formData.end_date) {
              validateField('end_date', formData.end_date);
            }
          }}
          error={fieldErrors.start_date}
          required
          validate={validators.required('Tanggal mulai harus diisi')}
        />

        <FormInput
          label="Tanggal Selesai"
          type="date"
          value={formData.end_date}
          onChange={(e) => {
            setFormData({ ...formData, end_date: e.target.value });
            validateField('end_date', e.target.value);
          }}
          error={fieldErrors.end_date}
          required
          validate={(value) => {
            const requiredError = validators.required('Tanggal selesai harus diisi')(value);
            if (requiredError) return requiredError;
            
            if (formData.start_date && new Date(value) < new Date(formData.start_date)) {
              return 'Tanggal selesai harus setelah tanggal mulai';
            }
            return undefined;
          }}
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 tap-target"
          disabled={loading}
        >
          Batal
        </button>
        <button
          type="submit"
          className="w-full sm:w-auto rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50 tap-target"
          disabled={loading}
        >
          {loading ? 'Menyimpan...' : 'Simpan Batch'}
        </button>
      </div>
    </form>
  );
}
