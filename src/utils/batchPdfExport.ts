import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Batch } from '../services/batch.service';
import type { Participant } from '../services/participant.service';

interface BatchReportData {
  batch: Batch;
  participants: Participant[];
  statistics: {
    total_participants: number;
    completed_tests: number;
    pending_tests: number;
    in_progress_tests: number;
  };
}

export function exportBatchReportToPDF(data: BatchReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Laporan Batch MMPI-2', pageWidth / 2, 20, { align: 'center' });
  
  // Batch Info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nama Batch: ${data.batch.name}`, 14, 35);
  doc.text(`Deskripsi: ${data.batch.description || '-'}`, 14, 42);
  doc.text(`Status: ${getStatusText(data.batch.status)}`, 14, 49);
  doc.text(`Tanggal Dibuat: ${formatDate(data.batch.created_at)}`, 14, 56);
  
  // Statistics Box
  doc.setFillColor(240, 240, 240);
  doc.rect(14, 65, pageWidth - 28, 35, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Statistik Batch', 18, 73);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Peserta: ${data.statistics.total_participants}`, 18, 81);
  doc.text(`Tes Selesai: ${data.statistics.completed_tests}`, 18, 88);
  doc.text(`Sedang Berjalan: ${data.statistics.in_progress_tests}`, 100, 81);
  doc.text(`Menunggu: ${data.statistics.pending_tests}`, 100, 88);
  
  const completionRate = data.statistics.total_participants > 0 
    ? Math.round((data.statistics.completed_tests / data.statistics.total_participants) * 100)
    : 0;
  doc.text(`Tingkat Penyelesaian: ${completionRate}%`, 18, 95);
  
  // Participants Table
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Daftar Peserta', 14, 115);
  
  const tableData = data.participants.map((p, index) => [
    (index + 1).toString(),
    p.name,
    p.gender === 'male' ? 'L' : 'P',
    p.age.toString(),
    p.test_token,
    getStatusText(p.test_status),
    p.test_mode === 'online' ? 'Online' : 'LJK',
    formatDate(p.test_completed_at || p.test_started_at),
  ]);
  
  autoTable(doc, {
    startY: 120,
    head: [['No', 'Nama', 'JK', 'Usia', 'Token', 'Status', 'Mode', 'Terakhir Aktif']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: 50,
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 40 },
      2: { cellWidth: 10, halign: 'center' },
      3: { cellWidth: 15, halign: 'center' },
      4: { cellWidth: 25, halign: 'center' },
      5: { cellWidth: 25, halign: 'center' },
      6: { cellWidth: 20, halign: 'center' },
      7: { cellWidth: 35 },
    },
    margin: { left: 14, right: 14 },
  });
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150);
    doc.text(
      `Halaman ${i} dari ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
    doc.text(
      `Dicetak pada: ${new Date().toLocaleString('id-ID')}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'right' }
    );
  }
  
  // Save PDF
  const filename = `Laporan_Batch_${data.batch.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}

function getStatusText(status: string | null): string {
  switch (status) {
    case 'active':
      return 'Aktif';
    case 'closed':
      return 'Ditutup';
    case 'archived':
      return 'Diarsipkan';
    case 'completed':
      return 'Selesai';
    case 'in_progress':
      return 'Sedang Berjalan';
    case 'pending':
      return 'Menunggu';
    default:
      return '-';
  }
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
