import { useState } from 'react';

interface InterpretationEditorProps {
  initialValue?: string;
  onSave: (interpretation: string) => Promise<void>;
  automatedInterpretation?: string;
}

export function InterpretationEditor({
  initialValue = '',
  onSave,
  automatedInterpretation
}: InterpretationEditorProps) {
  const [customInterpretation, setCustomInterpretation] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAutomated, setShowAutomated] = useState(true);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await onSave(customInterpretation);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving interpretation:', error);
      alert('Gagal menyimpan interpretasi');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setCustomInterpretation(initialValue);
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Interpretasi Klinis
        </h3>
        <div className="flex items-center gap-2">
          {automatedInterpretation && (
            <button
              onClick={() => setShowAutomated(!showAutomated)}
              className="text-sm text-primary hover:text-blue-600 font-medium"
            >
              {showAutomated ? 'Sembunyikan' : 'Tampilkan'} Interpretasi Otomatis
            </button>
          )}
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              Edit Interpretasi
            </button>
          )}
        </div>
      </div>

      {/* Automated Interpretation */}
      {automatedInterpretation && showAutomated && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
          <div className="flex items-start gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
            <h4 className="font-semibold text-slate-900 dark:text-white">
              Interpretasi Otomatis
            </h4>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 dark:text-slate-300">
              {automatedInterpretation}
            </pre>
          </div>
        </div>
      )}

      {/* Custom Interpretation */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-slate-600 dark:text-slate-400 text-[20px]">
            psychology
          </span>
          <h4 className="font-semibold text-slate-900 dark:text-white">
            Interpretasi Kustom Psikiater
          </h4>
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <textarea
              value={customInterpretation}
              onChange={(e) => setCustomInterpretation(e.target.value)}
              placeholder="Tambahkan interpretasi klinis kustom Anda di sini..."
              className="w-full h-64 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isSaving ? 'Menyimpan...' : 'Simpan Interpretasi'}
              </button>
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Batal
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            {customInterpretation ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 dark:text-slate-300">
                  {customInterpretation}
                </pre>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                Belum ada interpretasi kustom. Klik "Edit Interpretasi" untuk menambahkan.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Helper Text */}
      <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-900/30">
        <div className="flex items-start gap-2">
          <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-[18px] mt-0.5">
            info
          </span>
          <p className="text-xs text-amber-800 dark:text-amber-200">
            <strong>Catatan:</strong> Interpretasi kustom akan ditambahkan ke laporan PDF bersama dengan interpretasi otomatis. 
            Gunakan untuk menambahkan konteks klinis spesifik, rekomendasi, atau observasi tambahan.
          </p>
        </div>
      </div>
    </div>
  );
}
