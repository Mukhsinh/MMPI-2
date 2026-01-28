import { useState, useEffect } from 'react';
import { MessageSquare, Plus, X } from 'lucide-react';
import { useQueue } from '../../hooks/useQueue';
import type { QueueNote } from '../../services/queue.service';

interface QueueNotesProps {
  testSessionId: string;
  quickNotes?: string;
  onUpdateQuickNotes: (notes: string) => void;
}

export default function QueueNotes({
  testSessionId,
  quickNotes,
  onUpdateQuickNotes,
}: QueueNotesProps) {
  const { addNote, getQueueNotes } = useQueue();
  const [notes, setNotes] = useState<QueueNote[]>([]);
  const [showAddNote, setShowAddNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [quickNotesText, setQuickNotesText] = useState(quickNotes || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNotes();
  }, [testSessionId]);

  useEffect(() => {
    setQuickNotesText(quickNotes || '');
  }, [quickNotes]);

  const loadNotes = async () => {
    try {
      const data = await getQueueNotes(testSessionId);
      setNotes(data);
    } catch (err) {
      console.error('Error loading notes:', err);
    }
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim()) return;

    setLoading(true);
    try {
      await addNote(testSessionId, newNoteText);
      setNewNoteText('');
      setShowAddNote(false);
      await loadNotes();
    } catch (err) {
      console.error('Error adding note:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuickNotes = () => {
    onUpdateQuickNotes(quickNotesText);
  };

  return (
    <div className="space-y-4">
      {/* Quick Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Catatan Cepat (Flag)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={quickNotesText}
            onChange={(e) => setQuickNotesText(e.target.value)}
            placeholder="Tambahkan catatan atau flag singkat..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSaveQuickNotes}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Simpan
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Catatan ini akan ditampilkan di daftar antrian untuk referensi cepat
        </p>
      </div>

      {/* Detailed Notes */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Catatan Detail
          </label>
          <button
            onClick={() => setShowAddNote(!showAddNote)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
          >
            {showAddNote ? (
              <>
                <X className="w-4 h-4" />
                Batal
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Tambah Catatan
              </>
            )}
          </button>
        </div>

        {showAddNote && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <textarea
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Tulis catatan detail tentang tes ini..."
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => {
                  setShowAddNote(false);
                  setNewNoteText('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleAddNote}
                disabled={loading || !newNoteText.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Menyimpan...' : 'Simpan Catatan'}
              </button>
            </div>
          </div>
        )}

        {/* Notes List */}
        {notes.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Belum ada catatan detail</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div key={note.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">
                      {note.user?.full_name || 'Unknown'}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(note.created_at).toLocaleString('id-ID')}
                  </span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.note_text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
