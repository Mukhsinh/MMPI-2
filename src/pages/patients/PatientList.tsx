import { useState } from 'react';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { useNavigate } from 'react-router-dom';
import { usePatients } from '../../hooks/usePatient';
import type { PatientSearchParams } from '../../services/patient.service';
import { AddPatientModal, type PatientFormData } from '../../components/patients/AddPatientModal';
import { createPatient } from '../../services/patient.service';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/common/Toast';

export function PatientList() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [genderFilter, setGenderFilter] = useState<'male' | 'female' | undefined>();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const { toasts, removeToast, success, error: showError } = useToast();
    
    const searchParams: PatientSearchParams = {
        query: searchQuery || undefined,
        gender: genderFilter,
    };
    
    const { patients, loading, error, refetch } = usePatients(searchParams);

    const calculateAge = (dateOfBirth: string) => {
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    };

    const handleAddPatient = async (data: PatientFormData) => {
        try {
            const result = await createPatient(data);
            if (result.error) {
                showError(result.error);
                throw new Error(result.error);
            }
            success('Pasien berhasil ditambahkan');
            refetch();
        } catch (err) {
            throw err;
        }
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

            <AddPatientModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSubmit={handleAddPatient}
            />

            <Header
                breadcrumbs={[
                    { label: 'Database', href: '#' },
                    { label: 'Patients' }
                ]}
            />
            <div className="flex-1 p-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">Database Pasien</h2>
                    <button 
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-hover"
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        <Icon name="add" className="mr-2 !text-[20px]" />
                        Tambah Pasien
                    </button>
                </div>

                {/* Search and Filter */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Icon name="search" className="text-slate-400 !text-[20px]" />
                        </div>
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama atau ID..."
                            className="block w-full rounded-lg border-slate-300 bg-white py-2 pl-10 pr-3 text-sm placeholder-slate-500 focus:border-primary focus:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <select
                        className="rounded-lg border-slate-300 bg-white py-2 px-3 text-sm focus:border-primary focus:ring-primary"
                        value={genderFilter || ''}
                        onChange={(e) => setGenderFilter(e.target.value as 'male' | 'female' | undefined || undefined)}
                    >
                        <option value="">Semua Gender</option>
                        <option value="male">Laki-laki</option>
                        <option value="female">Perempuan</option>
                    </select>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    {loading ? (
                        <div className="p-8 text-center">
                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                            <p className="mt-2 text-sm text-slate-500">Memuat data pasien...</p>
                        </div>
                    ) : error ? (
                        <div className="p-8 text-center">
                            <Icon name="error" className="text-red-500 text-4xl mb-2" />
                            <p className="text-sm text-red-500">{error}</p>
                        </div>
                    ) : patients.length === 0 ? (
                        <div className="p-8 text-center">
                            <Icon name="folder_open" className="text-slate-300 text-4xl mb-2" />
                            <p className="text-sm text-slate-500">Tidak ada pasien ditemukan</p>
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 font-medium text-slate-500">
                                <tr>
                                    <th className="p-3">Nama</th>
                                    <th className="p-3">ID</th>
                                    <th className="p-3">Gender</th>
                                    <th className="p-3">Usia</th>
                                    <th className="p-3">Kontak</th>
                                    <th className="p-3">Dibuat</th>
                                    <th className="p-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {patients.map((patient) => (
                                    <tr 
                                        key={patient.id}
                                        className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                                        onClick={() => navigate(`/patients/${patient.id}`)}
                                    >
                                        <td className="p-3 font-medium">{patient.name}</td>
                                        <td className="p-3 text-slate-500">{patient.id.substring(0, 8)}</td>
                                        <td className="p-3 text-slate-500">
                                            {patient.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                                        </td>
                                        <td className="p-3 text-slate-500">
                                            {calculateAge(patient.date_of_birth)} tahun
                                        </td>
                                        <td className="p-3 text-slate-500">
                                            {patient.email || patient.phone || '-'}
                                        </td>
                                        <td className="p-3 text-slate-500">
                                            {formatDate(patient.created_at)}
                                        </td>
                                        <td className="p-3 text-right text-primary">Lihat</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </>
    );
}
