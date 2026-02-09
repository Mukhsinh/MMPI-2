import { useState } from 'react';
import { PsychogramChart, type PsychogramData } from './PsychogramChart';
import { PsychogramWithExport } from './PsychogramExport';

interface MultiSessionComparisonProps {
  sessions: PsychogramData[];
  patientName?: string;
}

export function MultiSessionComparison({
  sessions,
  patientName
}: MultiSessionComparisonProps) {
  const [selectedSessions, setSelectedSessions] = useState<string[]>(
    sessions.map(s => s.testSessionId)
  );

  const handleToggleSession = (sessionId: string) => {
    setSelectedSessions(prev => {
      if (prev.includes(sessionId)) {
        // Don't allow deselecting if it's the last one
        if (prev.length === 1) return prev;
        return prev.filter(id => id !== sessionId);
      } else {
        return [...prev, sessionId];
      }
    });
  };

  const filteredSessions = sessions.filter(s =>
    selectedSessions.includes(s.testSessionId)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">
          Perbandingan Multi-Sesi
          {patientName && ` - ${patientName}`}
        </h2>
        <p className="text-gray-600 mt-1">
          Bandingkan hasil tes dari berbagai sesi untuk melihat perkembangan
        </p>
      </div>

      {/* Session selector */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold mb-3">Pilih Sesi untuk Dibandingkan:</h3>
        <div className="space-y-2">
          {sessions.map((session, index) => (
            <label
              key={session.testSessionId}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedSessions.includes(session.testSessionId)}
                onChange={() => handleToggleSession(session.testSessionId)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="font-medium">
                  {session.label || `Sesi ${index + 1}`}
                </div>
                {session.testDate && (
                  <div className="text-sm text-gray-600">
                    {new Date(session.testDate).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                )}
              </div>
              <div
                className="w-4 h-4 rounded-full"
                style={{
                  backgroundColor: [
                    'rgb(59, 130, 246)',
                    'rgb(239, 68, 68)',
                    'rgb(34, 197, 94)',
                    'rgb(168, 85, 247)',
                    'rgb(251, 146, 60)',
                  ][index % 5]
                }}
              />
            </label>
          ))}
        </div>
        {selectedSessions.length === 1 && (
          <p className="text-sm text-amber-600 mt-2">
            * Minimal satu sesi harus dipilih
          </p>
        )}
      </div>

      {/* Comparison chart */}
      <PsychogramWithExport
        fileName={`psychogram-comparison-${patientName || 'patient'}`}
      >
        <PsychogramChart
          data={filteredSessions}
          showValidityScales={true}
          showClinicalScales={true}
          highlightElevated={true}
        />
      </PsychogramWithExport>

      {/* Summary statistics */}
      {filteredSessions.length > 1 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Ringkasan Perbandingan</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Jumlah Sesi Dibandingkan:
              </h4>
              <p className="text-2xl font-bold text-blue-600">
                {filteredSessions.length}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Rentang Waktu:
              </h4>
              <p className="text-sm">
                {filteredSessions[0]?.testDate &&
                  new Date(
                    Math.min(
                      ...filteredSessions
                        .filter(s => s.testDate)
                        .map(s => new Date(s.testDate!).getTime())
                    )
                  ).toLocaleDateString('id-ID')}
                {' - '}
                {filteredSessions[0]?.testDate &&
                  new Date(
                    Math.max(
                      ...filteredSessions
                        .filter(s => s.testDate)
                        .map(s => new Date(s.testDate!).getTime())
                    )
                  ).toLocaleDateString('id-ID')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
