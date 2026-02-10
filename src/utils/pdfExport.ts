import jsPDF from 'jspdf';
import type { GlobalStatistics, TestCompletionTrend, TopUser, ActiveBatch, ScoreDistribution } from '../services/dashboard.service';
import { supabase } from '../lib/supabase';

interface AppSettings {
  app_name: string;
  institution_name: string | null;
  institution_address: string | null;
  responsible_doctor: string | null;
  footer_text: string;
  logo_url: string | null;
}

/**
 * Fetch app settings from database
 */
async function getAppSettings(): Promise<AppSettings> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .single();

  if (error || !data) {
    // Return default settings if not found
    return {
      app_name: 'MMPI-2 Klinis',
      institution_name: 'Portal Asesmen Nasional',
      institution_address: '',
      responsible_doctor: '',
      footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.',
      logo_url: null,
    };
  }

  return data;
}

interface DashboardData {
  statistics: GlobalStatistics;
  trends: TestCompletionTrend[];
  topUsers: TopUser[];
  activeBatches: ActiveBatch[];
  averageCompletionTime: number;
  scoreDistributions: ScoreDistribution[];
  filters?: {
    startDate?: string;
    endDate?: string;
  };
}

/**
 * Export dashboard data to a professional PDF report
 */
export async function exportDashboardToPDF(data: DashboardData): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246]; // Blue
  const secondaryColor: [number, number, number] = [100, 116, 139]; // Slate
  const accentColor: [number, number, number] = [16, 185, 129]; // Green

  // Helper function to add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };

  // Header with gradient effect
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Laporan Dashboard MMPI-2', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistem Tes Psikologi MMPI-2', pageWidth / 2, 30, { align: 'center' });

  yPosition = 50;

  // Date range info
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(9);
  const dateRange = data.filters?.startDate && data.filters?.endDate
    ? `Periode: ${data.filters.startDate} s/d ${data.filters.endDate}`
    : 'Periode: Semua Data';
  doc.text(dateRange, 20, yPosition);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, pageWidth - 20, yPosition, { align: 'right' });
  
  yPosition += 15;

  // Section 1: Global Statistics
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Statistik Global', 20, yPosition);
  yPosition += 15;

  // Statistics cards in grid
  const stats = [
    { label: 'Total Pengguna', value: data.statistics.totalUsers, color: primaryColor },
    { label: 'Total Batch', value: data.statistics.totalBatches, color: [168, 85, 247] as [number, number, number] },
    { label: 'Total Pasien', value: data.statistics.totalPatients, color: accentColor },
    { label: 'Total Tes', value: data.statistics.totalTests, color: [251, 146, 60] as [number, number, number] },
  ];

  const cardWidth = (pageWidth - 50) / 2;
  const cardHeight = 25;
  let cardX = 20;
  let cardY = yPosition;

  stats.forEach((stat, index) => {
    if (index === 2) {
      cardX = 20;
      cardY += cardHeight + 5;
    }

    // Card background
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(cardX, cardY, cardWidth, cardHeight, 3, 3, 'F');
    
    // Colored accent bar
    doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
    doc.rect(cardX, cardY, 3, cardHeight, 'F');

    // Label
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(stat.label, cardX + 10, cardY + 10);

    // Value
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(stat.value.toString(), cardX + 10, cardY + 20);

    cardX += cardWidth + 10;
  });

  yPosition = cardY + cardHeight + 10;

  // Test status breakdown
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text(`Status Tes: ${data.statistics.completedTests} selesai, ${data.statistics.inProgressTests} berjalan, ${data.statistics.pendingTests} tertunda`, 20, yPosition);
  yPosition += 15;

  // Section 2: Performance Metrics
  checkPageBreak(40);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Metrik Kinerja', 20, yPosition);
  yPosition += 15;

  // Average completion time
  doc.setFillColor(250, 250, 250);
  doc.roundedRect(20, yPosition, (pageWidth - 50) / 2, 20, 3, 3, 'F');
  doc.setFillColor(251, 191, 36);
  doc.rect(20, yPosition, 3, 20, 'F');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Rata-rata Waktu Penyelesaian', 30, yPosition + 8);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`${data.averageCompletionTime} menit`, 30, yPosition + 16);

  // Completion rate
  const completionRate = data.statistics.totalTests > 0 
    ? Math.round((data.statistics.completedTests / data.statistics.totalTests) * 100) 
    : 0;
  
  doc.setFillColor(250, 250, 250);
  doc.roundedRect(20 + (pageWidth - 50) / 2 + 10, yPosition, (pageWidth - 50) / 2, 20, 3, 3, 'F');
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(20 + (pageWidth - 50) / 2 + 10, yPosition, 3, 20, 'F');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Tingkat Penyelesaian', 30 + (pageWidth - 50) / 2 + 10, yPosition + 8);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`${completionRate}%`, 30 + (pageWidth - 50) / 2 + 10, yPosition + 16);

  yPosition += 30;

  // Section 3: Active Batches
  checkPageBreak(60);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Batch Aktif Teratas', 20, yPosition);
  yPosition += 12;

  if (data.activeBatches.length > 0) {
    // Table header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Nama Batch', 25, yPosition + 5);
    doc.text('Peserta', pageWidth - 80, yPosition + 5);
    doc.text('Selesai', pageWidth - 50, yPosition + 5);
    doc.text('Rate', pageWidth - 25, yPosition + 5);
    yPosition += 8;

    // Table rows
    data.activeBatches.slice(0, 5).forEach((batch, index) => {
      checkPageBreak(10);
      
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const batchName = batch.batchName.length > 35 ? batch.batchName.substring(0, 32) + '...' : batch.batchName;
      doc.text(batchName, 25, yPosition + 5);
      doc.text(batch.totalParticipants.toString(), pageWidth - 80, yPosition + 5);
      doc.text(batch.completedTests.toString(), pageWidth - 50, yPosition + 5);
      doc.text(`${batch.completionRate}%`, pageWidth - 25, yPosition + 5);
      
      yPosition += 8;
    });
  } else {
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.text('Tidak ada batch aktif', 25, yPosition + 5);
    yPosition += 10;
  }

  yPosition += 10;

  // Section 4: Top Users
  checkPageBreak(60);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Pengguna Teraktif', 20, yPosition);
  yPosition += 12;

  if (data.topUsers.length > 0) {
    // Table header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Nama', 25, yPosition + 5);
    doc.text('Role', pageWidth - 80, yPosition + 5);
    doc.text('Aktivitas', pageWidth - 35, yPosition + 5);
    yPosition += 8;

    // Table rows
    data.topUsers.slice(0, 5).forEach((user, index) => {
      checkPageBreak(10);
      
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      const userName = user.userName.length > 30 ? user.userName.substring(0, 27) + '...' : user.userName;
      doc.text(userName, 25, yPosition + 5);
      doc.text(user.role, pageWidth - 80, yPosition + 5);
      doc.text(user.activityCount.toString(), pageWidth - 35, yPosition + 5);
      
      yPosition += 8;
    });
  } else {
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.text('Tidak ada data aktivitas', 25, yPosition + 5);
    yPosition += 10;
  }

  yPosition += 10;

  // Section 5: Score Distributions (if available)
  if (data.scoreDistributions.length > 0) {
    checkPageBreak(80);
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Distribusi Skor T-Score', 20, yPosition);
    yPosition += 12;

    data.scoreDistributions.slice(0, 3).forEach((distribution) => {
      checkPageBreak(40);
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(distribution.scaleName, 25, yPosition);
      yPosition += 8;

      distribution.ranges.forEach((range) => {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`${range.range}:`, 30, yPosition);
        doc.text(`${range.count} (${range.percentage}%)`, 60, yPosition);
        
        // Progress bar
        const barWidth = 100;
        const barHeight = 4;
        const barX = 100;
        doc.setFillColor(230, 230, 230);
        doc.rect(barX, yPosition - 3, barWidth, barHeight, 'F');
        
        const fillWidth = (range.percentage / 100) * barWidth;
        let barColor: [number, number, number] = accentColor;
        if (range.range.includes('≥ 80') || range.range.includes('65-79')) {
          barColor = [239, 68, 68]; // Red
        } else if (range.range.includes('55-64')) {
          barColor = [251, 146, 60]; // Amber
        }
        
        doc.setFillColor(barColor[0], barColor[1], barColor[2]);
        doc.rect(barX, yPosition - 3, fillWidth, barHeight, 'F');
        
        yPosition += 7;
      });
      
      yPosition += 5;
    });
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.', 20, pageHeight - 7);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 20, pageHeight - 7, { align: 'right' });
  }

  // Save the PDF
  const fileName = `Laporan-Dashboard-MMPI2-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}

/**
 * Generate batch report PDF with modern professional design
 */
export async function generateBatchReportPDF(
  batch: any,
  participants: any[],
  statistics: any
): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Fetch app settings
  const settings = await getAppSettings();

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246];
  const secondaryColor: [number, number, number] = [100, 116, 139];
  const accentColor: [number, number, number] = [16, 185, 129];

  // Helper function to add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - 25) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };

  // Header with gradient effect and logo
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  // Add logo if available
  if (settings.logo_url) {
    try {
      const img = new Image();
      img.src = settings.logo_url;
      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve; // Continue even if logo fails to load
      });
      doc.addImage(img, 'PNG', 15, 10, 20, 20);
    } catch (e) {
      console.error('Failed to load logo:', e);
    }
  }
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Laporan Batch MMPI-2', pageWidth / 2, 18, { align: 'center' });
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(batch.name, pageWidth / 2, 27, { align: 'center' });
  
  doc.setFontSize(8);
  doc.text(settings.institution_name || 'Portal Asesmen Nasional', pageWidth / 2, 34, { align: 'center' });
  
  if (settings.institution_address) {
    doc.setFontSize(7);
    doc.text(settings.institution_address, pageWidth / 2, 40, { align: 'center' });
  }
  
  doc.setFontSize(8);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  })}`, pageWidth / 2, 46, { align: 'center' });

  yPosition = 60;

  // Batch Information Section
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Informasi Batch', 20, yPosition);
  yPosition += 15;

  // Batch details
  const batchInfo = [
    { label: 'Nama Batch', value: batch.name },
    { label: 'Deskripsi', value: batch.description || '-' },
    { label: 'Status', value: batch.status === 'active' ? 'Aktif' : batch.status === 'closed' ? 'Ditutup' : 'Diarsipkan' },
    { label: 'Tanggal Dibuat', value: new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
  ];

  doc.setFontSize(10);
  batchInfo.forEach((info) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text(`${info.label}:`, 25, yPosition);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    const valueText = info.value.length > 60 ? info.value.substring(0, 57) + '...' : info.value;
    doc.text(valueText, 70, yPosition);
    
    yPosition += 8;
  });

  yPosition += 10;

  // Statistics Section
  checkPageBreak(50);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Statistik Peserta', 20, yPosition);
  yPosition += 15;

  // Statistics cards
  const stats = [
    { label: 'Total Peserta', value: statistics?.total_participants || 0, color: primaryColor },
    { label: 'Tes Selesai', value: statistics?.completed_tests || 0, color: accentColor },
    { label: 'Sedang Berjalan', value: statistics?.in_progress_tests || 0, color: [251, 146, 60] as [number, number, number] },
    { label: 'Menunggu', value: statistics?.pending_tests || 0, color: [251, 191, 36] as [number, number, number] },
  ];

  const cardWidth = (pageWidth - 50) / 2;
  const cardHeight = 22;
  let cardX = 20;
  let cardY = yPosition;

  stats.forEach((stat, index) => {
    if (index === 2) {
      cardX = 20;
      cardY += cardHeight + 5;
    }

    // Card background
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(cardX, cardY, cardWidth, cardHeight, 3, 3, 'F');
    
    // Colored accent bar
    doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
    doc.rect(cardX, cardY, 3, cardHeight, 'F');

    // Label
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(stat.label, cardX + 10, cardY + 9);

    // Value
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(stat.value.toString(), cardX + 10, cardY + 18);

    cardX += cardWidth + 10;
  });

  yPosition = cardY + cardHeight + 15;

  // Completion rate progress bar
  const completionRate = statistics?.total_participants > 0 
    ? Math.round((statistics.completed_tests / statistics.total_participants) * 100) 
    : 0;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Tingkat Penyelesaian', 25, yPosition);
  doc.setFont('helvetica', 'normal');
  doc.text(`${completionRate}%`, pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 5;

  // Progress bar
  const barWidth = pageWidth - 50;
  const barHeight = 8;
  doc.setFillColor(230, 230, 230);
  doc.roundedRect(25, yPosition, barWidth, barHeight, 2, 2, 'F');
  
  const fillWidth = (completionRate / 100) * barWidth;
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.roundedRect(25, yPosition, fillWidth, barHeight, 2, 2, 'F');

  yPosition += 20;

  // Participants List Section
  checkPageBreak(60);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Daftar Peserta', 20, yPosition);
  yPosition += 12;

  if (participants.length > 0) {
    // Table header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('No', 23, yPosition + 5);
    doc.text('Nama', 33, yPosition + 5);
    doc.text('Token', 95, yPosition + 5);
    doc.text('Status', pageWidth - 50, yPosition + 5);
    yPosition += 8;

    // Table rows
    participants.forEach((participant, index) => {
      checkPageBreak(8);
      
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      
      doc.text((index + 1).toString(), 23, yPosition + 5);
      
      const participantName = participant.name.length > 30 ? participant.name.substring(0, 27) + '...' : participant.name;
      doc.text(participantName, 33, yPosition + 5);
      
      doc.setFont('courier', 'normal');
      doc.text(participant.test_token, 95, yPosition + 5);
      
      doc.setFont('helvetica', 'normal');
      let statusText = '';
      let statusColor: [number, number, number] = [0, 0, 0];
      
      switch (participant.test_status) {
        case 'completed':
          statusText = 'Selesai';
          statusColor = accentColor;
          break;
        case 'in_progress':
          statusText = 'Berjalan';
          statusColor = [251, 146, 60];
          break;
        case 'pending':
          statusText = 'Menunggu';
          statusColor = [251, 191, 36];
          break;
        default:
          statusText = 'Unknown';
      }
      
      doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
      doc.text(statusText, pageWidth - 50, yPosition + 5);
      
      yPosition += 8;
    });
  } else {
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.text('Belum ada peserta dalam batch ini', 25, yPosition + 5);
    yPosition += 10;
  }

  // Signature Section
  checkPageBreak(60);
  yPosition += 15;
  
  const currentDate = new Date().toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text(`${settings.institution_name || 'Portal Asesmen Nasional'}, ${currentDate}`, pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 10;
  
  doc.setFontSize(9);
  doc.text('Penanggung Jawab,', pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 25; // Space for signature
  
  // Signature line
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(pageWidth - 70, yPosition, pageWidth - 25, yPosition);
  yPosition += 5;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(settings.responsible_doctor || 'Dokter Penanggung Jawab', pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 5;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('Psikolog/Psikiater Klinis', pageWidth - 25, yPosition, { align: 'right' });

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Footer background
    doc.setFillColor(245, 245, 245);
    doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
    
    // Footer line
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(15, pageHeight - 19, pageWidth - 15, pageHeight - 19);
    
    // Footer content
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    
    // Left side - Institution info
    doc.text(settings.institution_name || 'Portal Asesmen Nasional', 15, pageHeight - 13);
    if (settings.responsible_doctor) {
      doc.text(`Penanggung Jawab: ${settings.responsible_doctor}`, 15, pageHeight - 8);
    }
    
    // Center - Footer text
    doc.setFontSize(6);
    doc.text(settings.footer_text, pageWidth / 2, pageHeight - 8, { align: 'center' });
    
    // Right side - Page number
    doc.setFontSize(7);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
  }

  // Save the PDF
  const fileName = `Laporan-Batch-${batch.name.replace(/[^a-z0-9]/gi, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}

/**
 * Export participants list to PDF with modern professional design
 */
export async function exportParticipantsToPDF(
  batch: any,
  participants: any[]
): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Fetch app settings
  const settings = await getAppSettings();

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246];
  const secondaryColor: [number, number, number] = [100, 116, 139];
  const accentColor: [number, number, number] = [16, 185, 129];

  // Helper function to add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - 25) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };

  // Header with gradient effect and logo
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  // Add logo if available
  if (settings.logo_url) {
    try {
      const img = new Image();
      img.src = settings.logo_url;
      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
      doc.addImage(img, 'PNG', 15, 10, 20, 20);
    } catch (e) {
      console.error('Failed to load logo:', e);
    }
  }
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Daftar Peserta Batch', pageWidth / 2, 18, { align: 'center' });
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(batch.name, pageWidth / 2, 27, { align: 'center' });
  
  doc.setFontSize(8);
  doc.text(settings.institution_name || 'Portal Asesmen Nasional', pageWidth / 2, 34, { align: 'center' });
  
  if (settings.institution_address) {
    doc.setFontSize(7);
    doc.text(settings.institution_address, pageWidth / 2, 40, { align: 'center' });
  }
  
  doc.setFontSize(8);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  })}`, pageWidth / 2, 46, { align: 'center' });

  yPosition = 60;

  // Batch Information
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Informasi Batch', 20, yPosition);
  yPosition += 12;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  
  const batchInfo = [
    { label: 'Nama Batch', value: batch.name },
    { label: 'Status', value: batch.status === 'active' ? 'Aktif' : batch.status === 'closed' ? 'Ditutup' : 'Diarsipkan' },
    { label: 'Total Peserta', value: participants.length.toString() },
    { label: 'Tanggal Dibuat', value: new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
  ];

  batchInfo.forEach((info) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${info.label}:`, 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(info.value, 60, yPosition);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    yPosition += 6;
  });

  yPosition += 10;

  // Participants Table
  checkPageBreak(60);
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Daftar Peserta', 20, yPosition);
  yPosition += 12;

  if (participants.length > 0) {
    // Table header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(15, yPosition, pageWidth - 30, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('No', 18, yPosition + 5);
    doc.text('Nama', 28, yPosition + 5);
    doc.text('Email', 80, yPosition + 5);
    doc.text('Jenis Kelamin', 120, yPosition + 5);
    doc.text('Usia', 150, yPosition + 5);
    doc.text('Token', 165, yPosition + 5);
    yPosition += 8;

    // Table rows
    participants.forEach((participant, index) => {
      checkPageBreak(8);
      
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(15, yPosition, pageWidth - 30, 8, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      
      doc.text((index + 1).toString(), 18, yPosition + 5);
      
      const participantName = participant.name.length > 25 ? participant.name.substring(0, 22) + '...' : participant.name;
      doc.text(participantName, 28, yPosition + 5);
      
      const email = participant.email || '-';
      const emailText = email.length > 20 ? email.substring(0, 17) + '...' : email;
      doc.text(emailText, 80, yPosition + 5);
      
      doc.text(participant.gender === 'male' ? 'Laki-laki' : 'Perempuan', 120, yPosition + 5);
      doc.text(participant.age.toString(), 150, yPosition + 5);
      
      doc.setFont('courier', 'normal');
      doc.setFontSize(7);
      doc.text(participant.test_token, 165, yPosition + 5);
      
      yPosition += 8;
    });
  } else {
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(9);
    doc.text('Belum ada peserta dalam batch ini', 20, yPosition + 5);
    yPosition += 10;
  }

  // Signature Section
  checkPageBreak(60);
  yPosition += 15;
  
  const currentDate = new Date().toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text(`${settings.institution_name || 'Portal Asesmen Nasional'}, ${currentDate}`, pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 10;
  
  doc.setFontSize(9);
  doc.text('Penanggung Jawab,', pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 25; // Space for signature
  
  // Signature line
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(pageWidth - 70, yPosition, pageWidth - 25, yPosition);
  yPosition += 5;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(settings.responsible_doctor || 'Dokter Penanggung Jawab', pageWidth - 25, yPosition, { align: 'right' });
  yPosition += 5;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('Psikolog/Psikiater Klinis', pageWidth - 25, yPosition, { align: 'right' });

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Footer background
    doc.setFillColor(245, 245, 245);
    doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
    
    // Footer line
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(15, pageHeight - 19, pageWidth - 15, pageHeight - 19);
    
    // Footer content
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    
    // Left side - Institution info
    doc.text(settings.institution_name || 'Portal Asesmen Nasional', 15, pageHeight - 13);
    if (settings.responsible_doctor) {
      doc.text(`Penanggung Jawab: ${settings.responsible_doctor}`, 15, pageHeight - 8);
    }
    
    // Center - Footer text
    doc.setFontSize(6);
    doc.text(settings.footer_text, pageWidth / 2, pageHeight - 8, { align: 'center' });
    
    // Right side - Page number
    doc.setFontSize(7);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
  }

  // Save the PDF
  const fileName = `Daftar-Peserta-${batch.name.replace(/[^a-z0-9]/gi, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}
