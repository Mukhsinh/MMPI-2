import { useState } from 'react';
import { Icon } from '../Icon';
import { usePatientActions, usePatientClinicalNotes } from '../../hooks/usePatient';

interface ClinicalNotesProps {
  patientId: string;
  testSessionId?: string;
}

export function ClinicalNotes({ patientId, testSessionId }: ClinicalNotesProps) {
  const [noteText, setNoteText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { clinicalNotes, loading, refetch } = usePatientClinicalNotes(patientId);
  const { addNote, loading: addingNote } = usePatientActions();

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) {
      return;
    }

    try {
      await addNote(patientId, noteText, testSessionId);
      setNoteText('');
      setIsAdding(false);
      refetch();
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Catatan Klinis</h4>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center text-sm font-medium text-primary hover:text-primary-hover"
          >
            <Icon name="add" className="mr-1 !text-[18px]" />
            Tambah Catatan
          </button>
        )}
      </div>

      {/* Add Note Form */}
      {isAdding && (
        <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <textarea
            className="w-full rounded-lg border-slate-300 bg-white text-sm focus:border-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            rows={4}
            placeholder="Tulis catatan klinis..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            disabled={addingNote}
          />
          <div className="mt-3 flex gap-2 justify-end">
            <button
              onClick={() => {
                setIsAdding(false);
                setNoteText('');
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              disabled={addingNote}
            >
              Batal
            </button>
            <button
              onClick={handleAddNote}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={addingNote || !noteText.trim()}
            >
              {addingNote ? (
                <>
                  <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Icon name="save" className="mr-2 !text-[18px]" />
                  Simpan Catatan
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Notes List */}
      {loading ? (
        <div className="text-center py-4">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-2 text-sm text-slate-500">Memuat catatan...</p>
        </div>
      ) : clinicalNotes.length === 0 ? (
        <div className="text-center py-8">
          <Icon name="note" className="text-slate-300 text-4xl mb-2" />
          <p className="text-sm text-slate-500">Belum ada catatan klinis</p>
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="mt-3 text-sm font-medium text-primary hover:text-primary-hover"
            >
              Tambah catatan pertama
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {clinicalNotes.map((note) => (
            <div
              key={note.id}
              className="border-l-4 border-primary pl-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-r transition-colors"
            >
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {note.note_text}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Icon name="schedule" className="!text-[14px]" />
                <span>{formatDateTime(note.created_at)}</span>
                <span>•</span>
                <Icon name="person" className="!text-[14px]" />
                <span>{note.user_profiles?.full_name || 'Unknown'}</span>
                {note.test_session_id && (
                  <>
                    <span>•</span>
                    <Icon name="assignment" className="!text-[14px]" />
                    <span>Terkait tes: {note.test_session_id.substring(0, 8)}</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
