import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBatches } from '../../hooks/useBatch';
import { BatchForm } from '../../components/batches/BatchForm';
import { Header } from '../../components/Header';
import { Toast } from '../../components/common/Toast';
import type { CreateBatchData } from '../../services/batch.service';

export function BatchCreate() {
    const navigate = useNavigate();
    const { create } = useBatches();
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'success' | 'error'>('success');

    const handleSubmit = async (data: CreateBatchData) => {
        try {
            const batch = await create(data);
            setToastMessage('Batch berhasil dibuat');
            setToastType('success');
            setShowToast(true);
            
            // Navigate to batch dashboard after short delay
            setTimeout(() => {
                navigate(`/batches/${batch.id}`);
            }, 1000);
        } catch (error) {
            setToastMessage(error instanceof Error ? error.message : 'Gagal membuat batch');
            setToastType('error');
            setShowToast(true);
            throw error;
        }
    };

    const handleCancel = () => {
        navigate('/batches');
    };

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'System', href: '#' },
                    { label: 'Batch Management', href: '/batches' },
                    { label: 'Buat Batch Baru' }
                ]}
            />

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-3xl">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Buat Batch Baru
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Buat batch baru untuk mengelompok peserta tes MMPI-2
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <BatchForm onSubmit={handleSubmit} onCancel={handleCancel} />
                    </div>
                </div>
            </div>

            {showToast && (
                <Toast
                    id="batch-create-toast"
                    message={toastMessage}
                    type={toastType}
                    onClose={() => setShowToast(false)}
                />
            )}
        </>
    );
}
