import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { FormInput } from '../../components/common/FormInput';
import { FormSelect } from '../../components/common/FormSelect';
import { FormTextarea } from '../../components/common/FormTextarea';
import { usePatientActions } from '../../hooks/usePatient';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/common/Toast';

export function PatientCreate() {
    const navigate = useNavigate();
    const { create, loading } = usePatientActions();
    const { toasts, removeToast, success, error: showError } = useToast();

    const [formData, setFormData] = useState({
        name: '',
        date_of_birth: '',
        gender: 'male' as 'male' | 'female',
        email: '',
        phone: '',
        address: '',
        medical_history: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nama pasien harus diisi';
        }

        if (!formData.date_of_birth) {
            newErrors.date_of_birth = 'Tanggal lahir harus diisi';
        } else {
            const birthDate = new Date(formData.date_of_birth);
            const today = new Date();
            if (birthDate > today) {
                newErrors.date_of_birth = 'Tanggal lahir tidak valid';
            }
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Format email tidak valid';
        }

        if (formData.phone && !/^[0-9+\-\s()]+$/.test(formData.phone)) {
            newErrors.phone = 'Format nomor telepon tidak valid';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            showError('Mohon perbaiki kesalahan pada form');
            return;
        }

        try {
            await create({
                name: formData.name,
                date_of_birth: formData.date_of_birth,
                gender: formData.gender,
                email: formData.email || undefined,
                phone: formData.phone || undefined,
                address: formData.address || undefined,
                medical_history: formData.medical_history || undefined
            });

            success('Pasien berhasil ditambahkan');
            setTimeout(() => {
                navigate('/patients');
            }, 1500);
        } catch (err) {
            showError(err instanceof Error ? err.message : 'Gagal menambahkan pasien');
        }
    };

    const handleCancel = () => {
        navigate('/patients');
    };

    return (
        <>
            {/* Toast Notifications */}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map((toast) => (
                    <Toast
                        key={toast.id}
                        id={toast.id}
                        type={toast.type}
                        message={toast.message}
                        onClose={removeToast}
                        duration={toast.duration}
                    />
                ))}
            </div>

            <Header
                breadcrumbs={[
                    { label: 'Database', href: '#' },
                    { label: 'Patients', href: '/patients' },
                    { label: 'Tambah Pasien' }
                ]}
            />
            <div className="flex-1 p-8 overflow-y-auto bg-background-light dark:bg-background-dark">
                <div className="mx-auto max-w-3xl">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                Tambah Pasien Baru
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                Masukkan informasi pasien untuk membuat profil baru
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Informasi Dasar */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                                    Informasi Dasar
                                </h3>
                                <div className="space-y-4">
                                    <FormInput
                                        label="Nama Lengkap"
                                        name="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Masukkan nama lengkap pasien"
                                        required
                                        error={errors.name}
                                        disabled={loading}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Tanggal Lahir"
                                            name="date_of_birth"
                                            type="date"
                                            value={formData.date_of_birth}
                                            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                            required
                                            error={errors.date_of_birth}
                                            disabled={loading}
                                        />

                                        <FormSelect
                                            label="Jenis Kelamin"
                                            name="gender"
                                            value={formData.gender}
                                            onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'male' | 'female' })}
                                            options={[
                                                { value: 'male', label: 'Laki-laki' },
                                                { value: 'female', label: 'Perempuan' }
                                            ]}
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Informasi Kontak */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                                    Informasi Kontak (Opsional)
                                </h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="email@example.com"
                                            error={errors.email}
                                            disabled={loading}
                                        />

                                        <FormInput
                                            label="Nomor Telepon"
                                            name="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="08xxxxxxxxxx"
                                            error={errors.phone}
                                            disabled={loading}
                                        />
                                    </div>

                                    <FormTextarea
                                        label="Alamat"
                                        name="address"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        placeholder="Masukkan alamat lengkap"
                                        rows={3}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {/* Riwayat Medis */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                                    Riwayat Medis (Opsional)
                                </h3>
                                <FormTextarea
                                    label="Catatan Riwayat Medis"
                                    name="medical_history"
                                    value={formData.medical_history}
                                    onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                                    placeholder="Masukkan riwayat medis, alergi, kondisi kesehatan, atau informasi relevan lainnya"
                                    rows={5}
                                    disabled={loading}
                                />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={loading}
                                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Icon name="refresh" className="mr-2 !text-[18px] animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Icon name="save" className="mr-2 !text-[18px]" />
                                            Simpan Pasien
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
