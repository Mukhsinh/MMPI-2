import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { ClinicalNotes } from '../../components/patients/ClinicalNotes';
import { usePatient, usePatientTestSessions } from '../../hooks/usePatient';

export function PatientProfile() {
    const { patientId } = useParams<{ patientId: string }>();
    const { patient, loading: patientLoading } = usePatient(patientId);
    const { testSessions, loading: testsLoading } = usePatientTestSessions(patientId);
    const [activeTab, setActiveTab] = useState<'history' | 'longitudinal'>('history');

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

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('id-ID', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">Selesai</span>;
            case 'scored':
                return <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Sudah Diskor</span>;
            case 'in_progress':
                return <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">Sedang Berlangsung</span>;
            default:
                return <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-400">{status}</span>;
        }
    };

    if (patientLoading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                    <p className="mt-2 text-sm text-slate-500">Memuat data pasien...</p>
                </div>
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <Icon name="error" className="text-red-500 text-4xl mb-2" />
                    <p className="text-sm text-red-500">Pasien tidak ditemukan</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'Database', href: '#' },
                    { label: 'Patients', href: '/patients' },
                    { label: patient.name }
                ]}
            />

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-7xl space-y-6">

                    {/* Header Info */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{patient.name}</h2>
                                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Pasien Aktif</span>
                            </div>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                ID: {patient.id.substring(0, 8)} • 
                                Lahir: {formatDate(patient.date_of_birth)} ({calculateAge(patient.date_of_birth)} tahun) • 
                                Terdaftar: {formatDate(patient.created_at)}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <button className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                                <Icon name="picture_as_pdf" className="mr-2 !text-[20px]" />
                                Unduh Ringkasan Medis
                            </button>
                            <button className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                                <Icon name="add_circle" className="mr-2 !text-[20px]" />
                                Mulai Tes MMPI-2 Baru
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Sidebar Profile */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100 dark:border-slate-800">
                                    <div className="relative h-24 w-24 rounded-full bg-slate-100 dark:bg-slate-800 mb-4 overflow-hidden flex items-center justify-center">
                                        <Icon name="person" className="text-6xl text-slate-300" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{patient.name}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {patient.gender === 'male' ? 'Laki-laki' : 'Perempuan'}, {calculateAge(patient.date_of_birth)} Tahun
                                    </p>
                                </div>
                                <div className="pt-6 space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Info Kontak</label>
                                        {patient.phone && (
                                            <div className="mt-1 flex items-center gap-2 text-sm text-slate-900 dark:text-white">
                                                <Icon name="call" className="text-slate-400 !text-[18px]" />
                                                {patient.phone}
                                            </div>
                                        )}
                                        {patient.email && (
                                            <div className="mt-1 flex items-center gap-2 text-sm text-slate-900 dark:text-white">
                                                <Icon name="mail" className="text-slate-400 !text-[18px]" />
                                                {patient.email}
                                            </div>
                                        )}
                                        {patient.address && (
                                            <div className="mt-1 flex items-center gap-2 text-sm text-slate-900 dark:text-white">
                                                <Icon name="location_on" className="text-slate-400 !text-[18px]" />
                                                {patient.address}
                                            </div>
                                        )}
                                        {!patient.phone && !patient.email && !patient.address && (
                                            <p className="mt-1 text-sm text-slate-400">Tidak ada info kontak</p>
                                        )}
                                    </div>
                                    {patient.medical_history && (
                                        <div>
                                            <label className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Riwayat Medis</label>
                                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                                {patient.medical_history}
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <div className="pt-6 mt-4 border-t border-slate-100 dark:border-slate-800">
                                    <button className="w-full text-sm font-medium text-primary hover:text-primary-hover text-center">Edit Profil Pasien</button>
                                </div>
                            </div>

                            {/* Stats Mini Card */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Ringkasan Psikometrik</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Total Tes</div>
                                        <div className="text-xl font-bold text-slate-900 dark:text-white">
                                            {testsLoading ? '...' : testSessions.length}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Status</div>
                                        <div className="text-xl font-bold text-green-600 dark:text-green-400">
                                            Aktif
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content Area */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Tabs */}
                            <div className="border-b border-slate-200 dark:border-slate-800">
                                <nav aria-label="Tabs" className="-mb-px flex space-x-8">
                                    <button
                                        onClick={() => setActiveTab('history')}
                                        className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center gap-2 ${
                                            activeTab === 'history'
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <Icon name="history" className="!text-[18px]" />
                                        Riwayat Tes
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('longitudinal')}
                                        className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium flex items-center gap-2 ${
                                            activeTab === 'longitudinal'
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <Icon name="show_chart" className="!text-[18px]" />
                                        Grafik Longitudinal
                                    </button>
                                </nav>
                            </div>

                            {/* Test History Tab */}
                            {activeTab === 'history' && (
                                <div className="space-y-4">
                                    {testsLoading ? (
                                        <div className="text-center py-8">
                                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                                            <p className="mt-2 text-sm text-slate-500">Memuat riwayat tes...</p>
                                        </div>
                                    ) : testSessions.length === 0 ? (
                                        <div className="text-center py-8">
                                            <Icon name="folder_open" className="text-slate-300 text-4xl mb-2" />
                                            <p className="text-sm text-slate-500">Belum ada riwayat tes</p>
                                        </div>
                                    ) : (
                                        testSessions.map((session) => (
                                            <div key={session.id} className="group relative flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-primary/50 dark:border-slate-800 dark:bg-slate-900">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start gap-4">
                                                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${
                                                            session.status === 'completed' || session.status === 'scored'
                                                                ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                                                                : 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                                                        }`}>
                                                            <Icon name={session.status === 'completed' || session.status === 'scored' ? 'check_circle' : 'pending'} />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                                                                Tes MMPI-2
                                                            </h4>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                                {formatDateTime(session.started_at)} • ID Sesi: {session.id.substring(0, 8)}
                                                            </p>
                                                            {session.participants && (
                                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                                    Peserta: {session.participants.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        {getStatusBadge(session.status)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Longitudinal Tab */}
                            {activeTab === 'longitudinal' && (
                                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <p className="text-sm text-slate-500 text-center py-8">
                                        Grafik longitudinal akan ditampilkan di sini
                                    </p>
                                </div>
                            )}

                            {/* Clinical Notes Section */}
                            {patientId && <ClinicalNotes patientId={patientId} />}

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
