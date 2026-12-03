import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../../components/Header';
import type { PsychogramData } from '../../components/psychogram/PsychogramChart';
import { PsychogramChart } from '../../components/psychogram/PsychogramChart';
import { InterpretationEditor } from '../../components/reports/InterpretationEditor';
import { ValidityAssessment } from '../../components/reports/ValidityAssessment';
import { OtherValidityScalesPanel } from '../../components/reports/OtherValidityScalesPanel';
import { SupplementaryScalesPanel } from '../../components/reports/SupplementaryScalesPanel';
import {
  getRawScores,
  getTScores,
  calculateExtendedMMPI2Scores,
  CLINICAL_SCALES,
  VALIDITY_SCALES,
  type ExtendedMMPI2Scores,
} from '../../services/scoring.service';
import type { TestAnswer } from '../../types/database.types';
import { 
  generateReport, 
  getReportsByTestSession, 
  generatePDFReport, 
  updateCustomInterpretation,
  generateAutomatedInterpretation
} from '../../services/report.service';
import type { ReportData } from '../../services/report.service';
import { supabase } from '../../lib/supabase';

export function ClinicalReport() {
    const { testSessionId } = useParams<{ testSessionId: string }>();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [testSession, setTestSession] = useState<any>(null);
    const [participant, setParticipant] = useState<any>(null);
    const [rawScores, setRawScores] = useState<any>(null);
    const [tScores, setTScores] = useState<any>(null);
    const [extendedScores, setExtendedScores] = useState<ExtendedMMPI2Scores | null>(null);
    const [psychogramData, setPsychogramData] = useState<PsychogramData | null>(null);
    const [generating, setGenerating] = useState(false);
    const [report, setReport] = useState<any>(null);
    const [automatedInterpretation, setAutomatedInterpretation] = useState<string>('');
    const [customInterpretation, setCustomInterpretation] = useState<string>('');

    useEffect(() => {
        if (testSessionId) {
            loadReportData();
        }
    }, [testSessionId]);

    const loadReportData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Get test session with participant data
            const { data: session, error: sessionError } = await supabase
                .from('test_sessions')
                .select(`
                    *,
                    participants (
                        id,
                        name,
                        gender,
                        age,
                        email
                    )
                `)
                .eq('id', testSessionId)
                .single();

            if (sessionError || !session) {
                setError('Sesi tes tidak ditemukan');
                return;
            }

            setTestSession(session);
            const participantData = Array.isArray(session.participants) 
                ? session.participants[0] 
                : session.participants;
            setParticipant(participantData);

            // Get scores
            const { scores: rawScoresData, error: rawError } = await getRawScores(testSessionId!);
            const { scores: tScoresData, error: tError } = await getTScores(testSessionId!);

            if (rawError || !rawScoresData) {
                setError(rawError || 'Skor mentah tidak ditemukan');
                return;
            }

            if (tError || !tScoresData) {
                setError(tError || 'T-skor tidak ditemukan');
                return;
            }

            const answers: TestAnswer[] = Array.isArray(session.answers)
                ? (session.answers as unknown as TestAnswer[])
                : [];
            const ext = answers.length > 0 ? calculateExtendedMMPI2Scores(answers) : null;
            setExtendedScores(ext);

            const syncedRaw = ext
                ? {
                    ...rawScoresData,
                    validity: {
                        ...rawScoresData.validity,
                        VRIN: ext.otherValidity.VRIN.rawScore,
                        TRIN: ext.otherValidity.TRIN.rawScore,
                        Fb: ext.otherValidity.FB.rawScore,
                        Fp: ext.otherValidity.Fp.rawScore,
                        S: ext.otherValidity.S.rawScore,
                    },
                }
                : rawScoresData;

            const syncedT = ext
                ? {
                    ...tScoresData,
                    trinDisplay: ext.otherValidity.TRIN.tScoreDisplay,
                    validity: {
                        ...tScoresData.validity,
                        VRIN: ext.otherValidity.VRIN.tScore,
                        TRIN: ext.otherValidity.TRIN.tScore,
                        Fb: ext.otherValidity.FB.tScore,
                        Fp: ext.otherValidity.Fp.tScore,
                        S: ext.otherValidity.S.tScore,
                    },
                }
                : tScoresData;

            setRawScores(syncedRaw);
            setTScores(syncedT);

            // Generate automated interpretation
            const autoInterpretation = generateAutomatedInterpretation(syncedT, syncedRaw);
            setAutomatedInterpretation(autoInterpretation);

            // Check if report already exists
            const { reports } = await getReportsByTestSession(testSessionId!);
            if (reports && reports.length > 0) {
                setReport(reports[0]);
                setCustomInterpretation(reports[0].custom_interpretation || '');
            }

            // Prepare psychogram data
            const psychogramData: PsychogramData = {
                testSessionId: testSessionId!,
                testDate: session.completed_at || session.started_at,
                label: 'Sesi Saat Ini',
                tScores: tScoresData
            };
            setPsychogramData(psychogramData);

        } catch (err) {
            console.error('Error loading report data:', err);
            setError('Terjadi kesalahan saat memuat data laporan');
        } finally {
            setLoading(false);
        }
    };

    const handleExportPDF = async () => {
        if (!testSession || !participant || !rawScores || !tScores) return;

        try {
            setGenerating(true);

            const reportData: ReportData = {
                testSessionId: testSessionId!,
                patientId: testSession.patient_id,
                participantName: participant.name,
                participantGender: participant.gender,
                participantAge: participant.age,
                testDate: testSession.completed_at || testSession.started_at,
                rawScores,
                tScores,
                extendedScores: extendedScores || undefined
            };

            const { pdfBlob, error } = await generatePDFReport(
                reportData,
                customInterpretation || undefined
            );

            if (error) {
                alert('Gagal membuat PDF: ' + error);
                return;
            }

            // Download PDF
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laporan_${participant.name}_${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (err) {
            console.error('Error exporting PDF:', err);
            alert('Terjadi kesalahan saat mengekspor PDF');
        } finally {
            setGenerating(false);
        }
    };

    const handleSaveInterpretation = async (interpretation: string) => {
        if (!testSessionId) return;

        try {
            // If report doesn't exist, create it first
            if (!report) {
                const { report: newReport, error } = await generateReport(
                    testSessionId,
                    'clinical',
                    interpretation
                );

                if (error || !newReport) {
                    throw new Error(error || 'Gagal membuat laporan');
                }

                setReport(newReport);
                setCustomInterpretation(interpretation);
            } else {
                // Update existing report
                const { success, error } = await updateCustomInterpretation(
                    report.id,
                    interpretation
                );

                if (error || !success) {
                    throw new Error(error || 'Gagal memperbarui interpretasi');
                }

                setCustomInterpretation(interpretation);
            }
        } catch (error) {
            console.error('Error saving interpretation:', error);
            throw error;
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-slate-600">Memuat data laporan...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600"
                    >
                        Kembali ke Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!testSession || !participant || !rawScores || !tScores) {
        return null;
    }

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'Laporan', href: '/reports' },
                    { label: 'Laporan Klinis MMPI-2' },
                ]}
            />

            <div className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-6">
                <div className="mx-auto max-w-5xl space-y-6">
                    {/* Profile Header Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                                <div className="h-20 w-20 flex-shrink-0 rounded-full bg-slate-100 flex items-center justify-center border-2 border-slate-200">
                                    <span className="material-symbols-outlined text-4xl text-slate-400">person</span>
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{participant.name}</h1>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[16px]">badge</span> 
                                            ID: {participant.id.slice(0, 8)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[16px]">cake</span> 
                                            Usia: {participant.age}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[16px]">person</span> 
                                            Jenis Kelamin: {participant.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                                        </span>
                                    </div>
                                    <div className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                                        Tanggal Tes: <span className="text-slate-900 dark:text-white">
                                            {new Date(testSession.completed_at || testSession.started_at).toLocaleDateString('id-ID')}
                                        </span> | Protokol: <span className="bg-blue-50 dark:bg-blue-900/30 text-primary px-2 py-0.5 rounded text-xs uppercase font-bold tracking-wide">MMPI-2</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 self-start md:self-center w-full md:w-auto">
                                <button 
                                    onClick={handleExportPDF}
                                    disabled={generating}
                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                                    {generating ? 'Membuat PDF...' : 'Export PDF'}
                                </button>
                                <button 
                                    onClick={handlePrint}
                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[18px]">print</span>
                                    Cetak Laporan
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Psychogram Section */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profil Psychogram</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Skala Validitas & Klinis • T-Scores (0-120)</p>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-full border border-red-100 dark:border-red-900/30">
                                <span className="material-symbols-outlined text-[16px]">warning</span>
                                Ambang Klinis: 65T
                            </div>
                        </div>

                        {psychogramData && (
                            <PsychogramChart 
                                data={psychogramData}
                                showValidityScales={true}
                                showClinicalScales={true}
                                highlightElevated={true}
                                height={350}
                            />
                        )}
                    </div>

                    {/* Validity Assessment Section (Validity First) */}
                    {extendedScores && <OtherValidityScalesPanel extendedScores={extendedScores} />}
                    <ValidityAssessment tScores={tScores} rawScores={rawScores} />

                    {/* Supplementary Scales Section (15 Skala) */}
                    {extendedScores && <SupplementaryScalesPanel extendedScores={extendedScores} />}

                    {/* Scores Table & Interpretation Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Table Section */}
                        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
                            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Skor Mentah & T-Scores</h3>
                            </div>
                            <div className="overflow-x-auto rounded-b-xl">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-3">Skala</th>
                                            <th className="px-6 py-3">Nama</th>
                                            <th className="px-6 py-3 text-right">Raw</th>
                                            <th className="px-6 py-3 text-right">T-Score</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                                        {/* Validity Scales */}
                                        {VALIDITY_SCALES.map(scale => (
                                            <tr key={scale} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                                <td className="px-6 py-3 font-medium">{scale}</td>
                                                <td className="px-6 py-3 text-slate-500 dark:text-slate-400">
                                                    {scale === 'VRIN' && 'Variable Response Inconsistency'}
                                                    {scale === 'TRIN' && 'True Response Inconsistency'}
                                                    {scale === 'F' && 'Infrequency'}
                                                    {scale === 'Fb' && 'Back Infrequency (FB)'}
                                                    {scale === 'Fp' && 'Infrequency-Psychopathology'}
                                                    {scale === 'L' && 'Lie'}
                                                    {scale === 'K' && 'Correction'}
                                                    {scale === 'S' && 'Superlative Self-Presentation'}
                                                </td>
                                                <td className="px-6 py-3 text-right tabular-nums">
                                                    {rawScores.validity[scale]}
                                                </td>
                                                <td className={`px-6 py-3 text-right tabular-nums font-medium ${
                                                    tScores.validity[scale] >= 65 ? 'text-red-600 dark:text-red-400' : ''
                                                }`}>
                                                    {scale === 'TRIN' && tScores.trinDisplay
                                                      ? tScores.trinDisplay
                                                      : tScores.validity[scale].toFixed(1)}
                                                </td>
                                            </tr>
                                        ))}
                                        {/* Separator */}
                                        <tr className="border-b-2 border-slate-200 dark:border-slate-700">
                                            <td colSpan={4} className="py-2"></td>
                                        </tr>
                                        {/* Clinical Scales */}
                                        {CLINICAL_SCALES.map(scale => (
                                            <tr key={scale} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                                <td className="px-6 py-3 font-medium">{scale}</td>
                                                <td className="px-6 py-3 text-slate-500 dark:text-slate-400">
                                                    {scale === 'Hs' && 'Hypochondriasis'}
                                                    {scale === 'D' && 'Depression'}
                                                    {scale === 'Hy' && 'Hysteria'}
                                                    {scale === 'Pd' && 'Psychopathic Deviate'}
                                                    {scale === 'Mf' && 'Masculinity-Femininity'}
                                                    {scale === 'Pa' && 'Paranoia'}
                                                    {scale === 'Pt' && 'Psychasthenia'}
                                                    {scale === 'Sc' && 'Schizophrenia'}
                                                    {scale === 'Ma' && 'Hypomania'}
                                                    {scale === 'Si' && 'Social Introversion'}
                                                </td>
                                                <td className="px-6 py-3 text-right tabular-nums">
                                                    {rawScores.clinical[scale]}
                                                </td>
                                                <td className={`px-6 py-3 text-right tabular-nums font-medium ${
                                                    tScores.clinical[scale] >= 65 ? 'text-red-600 dark:text-red-400' : ''
                                                }`}>
                                                    {tScores.clinical[scale].toFixed(1)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Interpretation Section */}
                    <InterpretationEditor
                        initialValue={customInterpretation}
                        onSave={handleSaveInterpretation}
                        automatedInterpretation={automatedInterpretation}
                    />
                </div>
            </div>
        </>
    );
}
