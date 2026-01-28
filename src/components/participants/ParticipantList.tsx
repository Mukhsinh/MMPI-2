import { useState } from 'react';
import type { Participant } from '../../services/participant.service';

interface ParticipantListProps {
  participants: Participant[];
  onExport?: () => void;
  onRefresh?: () => void;
  onEdit?: (participant: Participant) => void;
  onDelete?: (participant: Participant) => void;
}

export function ParticipantList({
  participants,
  onExport,
  onRefresh,
  onEdit,
  onDelete,
}: ParticipantListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter participants
  const filteredParticipants = participants.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.test_token.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.email && p.email.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' || p.test_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
            Selesai
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span>
            Sedang Dikerjakan
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
            Menunggu
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xs">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="material-symbols-outlined text-slate-400 !text-[20px]">
              search
            </span>
          </div>
          <input
            className="block w-full rounded-lg border-slate-300 bg-slate-50 py-2 pl-10 pr-3 text-sm placeholder-slate-500 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:bg-slate-900"
            placeholder="Cari nama, email, atau token..."
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            className="rounded-lg border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Status: Semua</option>
            <option value="completed">Selesai</option>
            <option value="in_progress">Sedang Dikerjakan</option>
            <option value="pending">Menunggu</option>
          </select>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <span className="material-symbols-outlined !text-[20px]">
                refresh
              </span>
            </button>
          )}
          {onExport && (
            <button
              onClick={onExport}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <span className="material-symbols-outlined !text-[20px]">
                download
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-3 font-medium" scope="col">
                Nama Peserta
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Email
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Gender
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Usia
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Mode Tes
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Token
              </th>
              <th className="px-6 py-3 font-medium" scope="col">
                Status
              </th>
              <th className="px-6 py-3 text-center font-medium" scope="col">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
            {filteredParticipants.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-6 py-12 text-center text-slate-500 dark:text-slate-400"
                >
                  <div className="flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-4xl">
                      person_off
                    </span>
                    <p>Tidak ada peserta ditemukan</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredParticipants.map((participant) => (
                <tr
                  key={participant.id}
                  className="group hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-500">
                          {participant.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 dark:text-white">
                          {participant.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600 dark:text-slate-300">
                    {participant.email || '-'}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600 dark:text-slate-300">
                    {participant.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600 dark:text-slate-300">
                    {participant.age} tahun
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600 dark:text-slate-300">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      participant.test_mode === 'online' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                    }`}>
                      <span className="material-symbols-outlined !text-[14px]">
                        {participant.test_mode === 'online' ? 'computer' : 'description'}
                      </span>
                      {participant.test_mode === 'online' ? 'Online' : 'LJK'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {participant.test_token}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {getStatusBadge(participant.test_status)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(participant)}
                          className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                          title="Edit peserta"
                        >
                          <span className="material-symbols-outlined !text-[20px]">
                            edit
                          </span>
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(participant)}
                          className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                          title="Hapus peserta"
                        >
                          <span className="material-symbols-outlined !text-[20px]">
                            delete
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 px-6 py-3 dark:border-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Menampilkan {filteredParticipants.length} dari {participants.length}{' '}
          peserta
        </p>
      </div>
    </div>
  );
}
