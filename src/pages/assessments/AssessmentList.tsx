import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface Assessment {
    id: string;
    participantName: string;
    participantId: string;
    age: number;
    gender: string;
    testDate: string;
    protocol: string;
    status: 'completed' | 'in_progress' | 'pending';
    testToken: string;
    testMode: 'online' | 'ljk' | null;
    batchId: string | null;
}

export function AssessmentList() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [assessments, setAssessments] = useState<Assessment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAssessments();
    }, [statusFilter]);

    const loadAssessments = async () => {
        try {
            setLoading(true);
            
            // Load test sessions with participants and batches
            let query = supabase
                .from('test_sessions')
                .select(`
                    id,
                    started_at,
                    completed_at,
                    status,
                    test_type,
                    participant_id,
                    patient_id
                `)
                .order('started_at', { ascending: false });

            // Filter by status
            if (statusFilter !== 'all') {
                if (statusFilter === 'completed') {
                    query = query.eq('status', 'completed');
                } else if (statusFilter === 'in_progress') {
                    query = query.eq('status', 'in_progress');
                } else if (statusFilter === 'pending') {
                    query = query.eq('status', 'in_progress').is('completed_at', null);
                }
            }

            const { data: sessions, error: sessionsError } = await query;

            if (sessionsError) throw sessionsError;

            // Get all unique participant and patient IDs
            const participantIds = sessions?.map(s => s.participant_id).filter((id): id is string => id !== null) || [];
            const patientIds = sessions?.map(s => s.patient_id).filter((id): id is string => id !== null) || [];

            // Load participants data only if there are participant IDs
            let participants: any[] = [];
            if (participantIds.length > 0) {
                const { data } = await supabase
                    .from('participants')
                    .select('id, name, age, gender, batch_id, test_token, test_mode, batches(name)')
                    .in('id', participantIds);
                participants = data || [];
            }

            // Load patients data only if there are patient IDs
            let patients: any[] = [];
            if (patientIds.length > 0) {
                const { data } = await supabase
                    .from('patients')
                    .select('id, name, date_of_birth, gender')
                    .in('id', patientIds);
                patients = data || [];
            }

            // Create maps for quick lookup
            const participantsMap = new Map(participants.map(p => [p.id, p]));
            const patientsMap = new Map(patients.map(p => [p.id, p]));

            // Transform data to Assessment format
            const transformedData: Assessment[] = (sessions || []).map((session: any) => {
                const participant = session.participant_id ? participantsMap.get(session.participant_id) : null;
                const patient = session.patient_id ? patientsMap.get(session.patient_id) : null;
                const person = participant || patient;

                // Calculate age from date_of_birth if patient
                let age: number | undefined;
                if (participant) {
                    age = participant.age;
                } else if (patient && patient.date_of_birth) {
                    const birthDate = new Date(patient.date_of_birth);
                    const today = new Date();
                    age = today.getFullYear() - birthDate.getFullYear();
                }

                // Map status
                let mappedStatus: 'completed' | 'in_progress' | 'pending' = 'pending';
                if (session.status === 'completed' || session.status === 'scored') {
                    mappedStatus = 'completed';
                } else if (session.status === 'in_progress') {
                    mappedStatus = session.completed_at ? 'completed' : 'in_progress';
                }

                return {
                    id: session.id,
                    participantName: person?.name || 'Tidak Diketahui',
                    participantId: person?.id?.substring(0, 8) || '-',
                    age: age || 0,
                    gender: person?.gender === 'male' ? 'Laki-laki' : 'Perempuan',
                    testDate: session.started_at || session.completed_at,
                    protocol: session.test_type?.toUpperCase() || 'MMPI-2',
                    status: mappedStatus,
                    testToken: participant?.test_token || '-',
                    testMode: participant?.test_mode || null,
                    batchId: participant?.batch_id || null
                };
            });

            setAssessments(transformedData);
        } catch (error) {
            console.error('Error loading assessments:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAssessments = assessments.filter(assessment => {
        const searchLower = searchQuery.toLowerCase();
        return (
            assessment.participantName.toLowerCase().includes(searchLower) ||
            assessment.participantId.toLowerCase().includes(searchLower) ||
            assessment.testToken.toLowerCase().includes(searchLower)
        );
    });

    return (
        <>
            <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6">
                <div className="flex items-center gap-4">
                    <button className="md:hidden text-slate-500 hover:text-slate-700">
                        <span className="material-symbols-outlined">menu</span>
                    </button>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Asesmen</h2>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden sm:flex relative items-center">
                        <span className="material-symbols-outlined absolute left-3 text-slate-400 text-[20px]">search</span>
                        <input 
                            className="h-9 w-64 rounded-full border-none bg-slate-100 dark:bg-slate-800 py-1 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 placeholder:text-slate-400" 
                            placeholder="Cari asesmen..." 
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button className="relative text-slate-500 hover:text-slate-700 dark:text-slate-400">
                        <span className="material-symbols-outlined">notifications</span>
                        <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-red-500"></span>
                    </button>
                    <div className="h-8 w-8 rounded-full bg-slate-200 bg-cover bg-center"></div>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-6">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Quick Actions */}
                    <div className="grid gap-4 md:grid-cols-4">
                        <button 
                            onClick={() => navigate('/assessments/online-test')}
                            className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                <span className="material-symbols-outlined text-2xl">laptop_mac</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tes Online</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Mulai pengerjaan tes MMPI-2 secara online</p>
                            </div>
                        </button>

                        <button 
                            onClick={() => navigate('/assessments/omr-processor')}
                            className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                                <span className="material-symbols-outlined text-2xl">scanner</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Prosesor Scan OMR</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Proses dan validasi hasil scan LJK</p>
                            </div>
                        </button>

                        <button 
                            onClick={() => navigate('/interview/schedule')}
                            className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                                <span className="material-symbols-outlined text-2xl">video_call</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Interview</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Jadwalkan dan kelola sesi interview</p>
                            </div>
                        </button>

                        <button 
                            onClick={() => navigate('/reports')}
                            className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                <span className="material-symbols-outlined text-2xl">clinical_notes</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Laporan Klinis</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Lihat dan kelola laporan klinis</p>
                            </div>
                        </button>
                    </div>

                    {/* Recent Assessments */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Asesmen Terbaru</h3>
                            <div className="flex items-center gap-3">
                                <select 
                                className="rounded-lg border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">Semua Status</option>
                                <option value="completed">Selesai</option>
                                <option value="in_progress">Sedang Berlangsung</option>
                                <option value="pending">Menunggu</option>
                                </select>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                </div>
                            ) : filteredAssessments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-slate-400">
                                    <span className="material-symbols-outlined text-4xl mb-2">inbox</span>
                                    <p>Tidak ada asesmen ditemukan</p>
                                </div>
                            ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3">Peserta</th>
                                        <th className="px-6 py-3">Demografi</th>
                                        <th className="px-6 py-3">Token</th>
                                        <th className="px-6 py-3">Mode Test</th>
                                        <th className="px-6 py-3">Tanggal Tes</th>
                                        <th className="px-6 py-3">Protokol</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                                    {filteredAssessments.map((assessment) => (
                                        <tr key={assessment.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 flex-shrink-0 rounded-full bg-slate-100 bg-cover bg-center border-2 border-slate-100"></div>
                                                    <div>
                                                        <div className="font-semibold text-slate-900 dark:text-white">
                                                            {assessment.participantName}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            ID: {assessment.participantId}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm">
                                                    <div>Usia: {assessment.age} tahun</div>
                                                    <div className="text-slate-500 dark:text-slate-400">
                                                        Jenis Kelamin: {assessment.gender}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
                                                    {assessment.testToken}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {assessment.testMode ? (
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        assessment.testMode === 'online' 
                                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                                            : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                                                    }`}>
                                                        {assessment.testMode === 'online' ? 'Online' : 'LJK'}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-slate-700 dark:text-slate-300">
                                                    {new Date(assessment.testDate).toLocaleDateString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="bg-blue-50 dark:bg-blue-900/30 text-primary px-2 py-0.5 rounded text-xs uppercase font-bold tracking-wide">
                                                    {assessment.protocol}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {assessment.status === 'completed' && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                                                        Selesai
                                                    </span>
                                                )}
                                                {assessment.status === 'in_progress' && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                                        Berlangsung
                                                    </span>
                                                )}
                                                {assessment.status === 'pending' && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                                                        Menunggu
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => navigate(`/assessments/clinical-results/${assessment.id}`)}
                                                        disabled={assessment.status !== 'completed'}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">clinical_notes</span>
                                                        Hasil Klinis
                                                    </button>
                                                    <button 
                                                        onClick={() => navigate(`/reports/${assessment.id}`)}
                                                        disabled={assessment.status !== 'completed'}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">description</span>
                                                        Laporan
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
