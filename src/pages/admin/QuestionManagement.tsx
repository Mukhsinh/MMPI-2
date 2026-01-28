import { useState, useEffect } from 'react';
import { useQuestions } from '../../hooks/useQuestions';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';
import { Toast } from '../../components/common/Toast';

interface Question {
  number: number;
  text: string;
  scales: string[];
  keyed_direction: boolean;
}

export function QuestionManagement() {
  const { questions, loading, error: hookError, updateQuestion, validateAllQuestions } = useQuestions();
  const [editingNumber, setEditingNumber] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [filter, setFilter] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [validationResult, setValidationResult] = useState<{
    total: number;
    filled: number;
    missing: number[];
  } | null>(null);

  useEffect(() => {
    if (hookError) {
      setError(hookError);
    }
  }, [hookError]);

  const handleEdit = (question: Question) => {
    setEditingNumber(question.number);
    setEditText(question.text);
  };

  const handleSave = async (questionNumber: number) => {
    if (!editText.trim()) {
      setError(new Error('Pertanyaan tidak boleh kosong'));
      return;
    }

    try {
      await updateQuestion(questionNumber, editText);
      setEditingNumber(null);
      setEditText('');
      setShowSuccess(true);
    } catch (err) {
      setError(err as Error);
    }
  };

  const handleCancel = () => {
    setEditingNumber(null);
    setEditText('');
  };

  const handleValidate = async () => {
    const result = await validateAllQuestions();
    setValidationResult(result);
  };

  const filteredQuestions = questions.filter(q => 
    q.number.toString().includes(filter) ||
    q.text.toLowerCase().includes(filter.toLowerCase())
  );

  // Helper function untuk cek apakah pertanyaan masih template
  const isTemplateQuestion = (text: string) => {
    const trimmed = text.trim();
    return trimmed.startsWith('Pertanyaan #') || 
           trimmed.startsWith('Pertanyaan nomor') ||
           trimmed === '';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="h-full overflow-y-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Manajemen Pertanyaan MMPI-2</h1>
          <p className="text-gray-600">
            Masukkan pertanyaan dari materi resmi MMPI-2 yang Anda miliki
          </p>
        </div>

        {/* Validation Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-blue-900">Status Pertanyaan</h3>
              {validationResult && (
                <p className="text-sm text-blue-700 mt-1">
                  Terisi: {validationResult.filled} / {validationResult.total} pertanyaan
                  {validationResult.missing.length > 0 && (
                    <span className="text-red-600 ml-2">
                      ({validationResult.missing.length} pertanyaan belum diisi)
                    </span>
                  )}
                </p>
              )}
            </div>
            <button
              onClick={handleValidate}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Validasi Semua
            </button>
          </div>
          
          {validationResult && validationResult.missing.length > 0 && (
            <div className="mt-3 p-3 bg-white rounded border border-blue-200">
              <p className="text-sm font-medium text-gray-700 mb-2">
                Nomor pertanyaan yang belum diisi:
              </p>
              <p className="text-sm text-gray-600">
                {validationResult.missing.slice(0, 20).join(', ')}
                {validationResult.missing.length > 20 && ` ... dan ${validationResult.missing.length - 20} lainnya`}
              </p>
            </div>
          )}
        </div>

        {/* Filter */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Cari berdasarkan nomor atau teks pertanyaan..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Questions List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                  No.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pertanyaan
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Skala
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredQuestions.map((question) => (
                <tr key={question.number} className={isTemplateQuestion(question.text) ? 'bg-yellow-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {question.number}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {editingNumber === question.number ? (
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Masukkan teks pertanyaan dari materi resmi Anda"
                      />
                    ) : (
                      <span className={isTemplateQuestion(question.text) ? 'text-gray-400 italic' : ''}>
                        {question.text}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-wrap gap-1">
                      {question.scales.map((code) => (
                        <span key={code} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {code}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {editingNumber === question.number ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSave(question.number)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Simpan
                        </button>
                        <button
                          onClick={handleCancel}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEdit(question)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Petunjuk Penggunaan:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Klik tombol "Edit" pada pertanyaan yang ingin diisi</li>
            <li>Salin pertanyaan dari materi resmi MMPI-2 Anda</li>
            <li>Tempel (paste) ke dalam kotak teks</li>
            <li>Klik "Simpan" untuk menyimpan pertanyaan</li>
            <li>Ulangi untuk semua 567 pertanyaan</li>
            <li>Klik "Validasi Semua" untuk memastikan tidak ada yang terlewat</li>
          </ol>
          <p className="mt-3 text-sm text-gray-600 italic">
            Catatan: Pertanyaan dengan latar kuning adalah pertanyaan yang masih menggunakan template default
          </p>
        </div>

        {error && (
          <ErrorModal 
            isOpen={!!error} 
            error={{
              message: error.message,
              code: 'ERR_0001',
              timestamp: new Date().toISOString()
            }} 
            onClose={() => setError(null)} 
          />
        )}
        {showSuccess && (
          <Toast
            id="question-save-success"
            message="Pertanyaan berhasil disimpan"
            type="success"
            onClose={() => setShowSuccess(false)}
          />
        )}
      </div>
    </div>
  );
}
