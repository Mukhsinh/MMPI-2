import { useState } from 'react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Toast } from '../../components/common/Toast';
import { supabase } from '../../lib/supabase';

export function BulkQuestionImport() {
  const [importText, setImportText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number } | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleImport = async () => {
    if (!importText.trim()) {
      alert('Silakan masukkan data pertanyaan');
      return;
    }

    setLoading(true);
    try {
      // Parse format: nomor|pertanyaan
      const lines = importText.split('\n').filter(line => line.trim());
      const questions = lines.map(line => {
        const [numberStr, text] = line.split('|');
        return {
          number: parseInt(numberStr.trim()),
          text: text?.trim() || ''
        };
      }).filter(q => q.number && q.text);

      // Update satu per satu
      let successCount = 0;
      for (const q of questions) {
        const { error } = await supabase
          .from('questions')
          .update({ text: q.text })
          .eq('number', q.number);
        
        if (!error) {
          successCount++;
        }
      }
      
      setResult({
        success: successCount,
        failed: lines.length - successCount
      });
      setShowSuccess(true);
      setImportText('');
    } catch (err) {
      alert('Gagal mengimpor pertanyaan: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const { data: questions, error } = await supabase
        .from('questions')
        .select('number, text, scales, keyed_direction')
        .order('number');

      if (error) throw error;

      const exportText = questions
        .map(q => `${q.number}|${q.text}`)
        .join('\n');

      // Download as file
      const blob = new Blob([exportText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mmpi2-questions-${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Gagal mengekspor pertanyaan: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Import/Export Pertanyaan Massal</h1>
        <p className="text-gray-600">
          Import atau export pertanyaan dalam jumlah banyak sekaligus
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Import Pertanyaan</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Format: nomor|pertanyaan (satu baris per pertanyaan)
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder="1|Saya suka membaca majalah mekanik&#10;2|Saya memiliki nafsu makan yang baik&#10;3|Saya mudah terbangun di pagi hari"
            />
          </div>

          <button
            onClick={handleImport}
            disabled={!importText.trim()}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Import Pertanyaan
          </button>

          {result && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
              <p className="text-sm text-green-800">
                Berhasil: {result.success} pertanyaan
                {result.failed > 0 && ` | Gagal: ${result.failed}`}
              </p>
            </div>
          )}
        </div>

        {/* Export Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Export Pertanyaan</h2>
          
          <p className="text-sm text-gray-600 mb-4">
            Export semua pertanyaan ke file teks untuk backup atau editing eksternal
          </p>

          <button
            onClick={handleExport}
            className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Export ke File
          </button>

          <div className="mt-6 p-4 bg-gray-50 rounded">
            <h3 className="font-medium text-gray-900 mb-2">Cara Menggunakan:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>Export pertanyaan yang ada ke file</li>
              <li>Edit file menggunakan text editor (Notepad, VS Code, dll)</li>
              <li>Salin pertanyaan dari materi resmi MMPI-2 Anda</li>
              <li>Paste ke file dengan format: nomor|pertanyaan</li>
              <li>Simpan file</li>
              <li>Salin isi file dan paste ke kotak Import</li>
              <li>Klik Import Pertanyaan</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">Contoh Format Import:</h3>
        <pre className="bg-white p-4 rounded border border-blue-200 text-sm overflow-x-auto">
{`1|Saya suka membaca majalah mekanik
2|Saya memiliki nafsu makan yang baik
3|Saya mudah terbangun di pagi hari
4|Saya pikir saya akan menyukai pekerjaan sebagai pustakawan
5|Saya mudah terbangun karena suara bising`}
        </pre>
        <p className="mt-3 text-sm text-blue-700">
          Setiap baris harus berisi nomor pertanyaan, diikuti karakter | (pipe), kemudian teks pertanyaan
        </p>
      </div>

      {showSuccess && (
        <Toast
          id="bulk-import-success"
          message="Pertanyaan berhasil diimpor"
          type="success"
          onClose={() => setShowSuccess(false)}
        />
      )}
    </div>
  );
}
