import jsPDF from 'jspdf';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type Participant = Database['public']['Tables']['participants']['Row'];

export interface LJKLayoutOptions {
  columns?: number;
  bubbleSize?: number;
  paperSize?: 'a4' | 'letter';
}

interface LJKGenerationResult {
  pdf: jsPDF;
  filename: string;
}

/**
 * Generate LJK (Lembar Jawaban Komputer) untuk satu participant
 */
export async function generateLJK(
  participant: Participant,
  batchName: string,
  options: LJKLayoutOptions = {}
): Promise<LJKGenerationResult> {
  console.log('generateLJK called', { participant: participant.name, batchName, options });
  
  const {
    columns = 4,
    bubbleSize = 3,
    paperSize = 'a4'
  } = options;

  // Create PDF dengan ukuran A4 (210mm x 297mm)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: paperSize
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Margins
  const margin = 10;
  const contentWidth = pageWidth - (2 * margin);

  // Draw alignment marks (corner squares untuk OMR scanning)
  drawAlignmentMarks(pdf, margin, pageHeight);

  // Header section
  let yPos = margin + 8;
  
  // Title
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('MMPI-2 ANSWER SHEET', margin, yPos);
  
  yPos += 6;
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Lembar Jawaban Komputer (LJK)', margin, yPos);

  // Participant info box
  yPos += 10;
  const infoBoxHeight = 25;
  pdf.setDrawColor(0);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, yPos, contentWidth * 0.65, infoBoxHeight);

  // Participant details
  pdf.setFontSize(9);
  const infoYStart = yPos + 5;
  pdf.text(`Nama: ${participant.name}`, margin + 3, infoYStart);
  pdf.text(`ID Peserta: ${participant.id.substring(0, 8)}`, margin + 3, infoYStart + 5);
  pdf.text(`Batch: ${batchName}`, margin + 3, infoYStart + 10);
  pdf.text(`Token: ${participant.test_token}`, margin + 3, infoYStart + 15);

  // QR Code placeholder (untuk scanning)
  const qrSize = infoBoxHeight;
  const qrX = pageWidth - margin - qrSize;
  pdf.rect(qrX, yPos, qrSize, qrSize);
  pdf.setFontSize(8);
  pdf.text('QR Code', qrX + qrSize / 2, yPos + qrSize / 2, { align: 'center' });

  // Instructions
  yPos += infoBoxHeight + 8;
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'italic');
  pdf.text('Petunjuk: Hitamkan bulatan dengan pensil 2B. Jangan melipat atau mengotori lembar ini.', margin, yPos);

  // Answer bubbles section
  yPos += 8;
  const questionsPerColumn = Math.ceil(567 / columns);
  const columnWidth = contentWidth / columns;
  const bubbleSpacing = 6;

  // Draw answer grid
  for (let col = 0; col < columns; col++) {
    const colX = margin + (col * columnWidth);
    let colY = yPos;

    // Column header
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.text('No.', colX + 2, colY);
    pdf.text('T', colX + 12, colY);
    pdf.text('F', colX + 18, colY);
    
    colY += 3;
    pdf.setLineWidth(0.1);
    pdf.line(colX, colY, colX + columnWidth - 2, colY);
    colY += 2;

    // Questions
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6);

    for (let i = 0; i < questionsPerColumn; i++) {
      const questionNum = (col * questionsPerColumn) + i + 1;
      if (questionNum > 567) break;

      // Question number
      pdf.text(questionNum.toString(), colX + 2, colY + 2);

      // True bubble
      pdf.circle(colX + 12, colY + 1, bubbleSize / 2);

      // False bubble
      pdf.circle(colX + 18, colY + 1, bubbleSize / 2);

      colY += bubbleSpacing;

      // Check if we need a new page
      if (colY > pageHeight - margin - 10 && questionNum < 567) {
        pdf.addPage();
        drawAlignmentMarks(pdf, margin, pageHeight);
        colY = margin + 10;
        
        // Redraw column header on new page
        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'bold');
        pdf.text('No.', colX + 2, colY);
        pdf.text('T', colX + 12, colY);
        pdf.text('F', colX + 18, colY);
        colY += 3;
        pdf.line(colX, colY, colX + columnWidth - 2, colY);
        colY += 2;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(6);
      }
    }
  }

  // Footer dengan unique identifier
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.text(
      `LJK-${participant.test_token} | Halaman ${i}/${totalPages}`,
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );
  }

  const filename = `LJK_${participant.name.replace(/\s+/g, '_')}_${participant.test_token}.pdf`;

  console.log('LJK generated successfully:', filename);
  return { pdf, filename };
}

/**
 * Generate LJK untuk semua participants dalam batch
 */
export async function generateBulkLJK(
  batchId: string,
  options: LJKLayoutOptions = {}
): Promise<LJKGenerationResult> {
  console.log('generateBulkLJK called', { batchId, options });
  
  // Fetch batch info
  const { data: batch, error: batchError } = await supabase
    .from('batches')
    .select('name')
    .eq('id', batchId)
    .single();

  if (batchError || !batch) {
    console.error('Batch fetch error:', batchError);
    throw new Error('Batch tidak ditemukan');
  }

  console.log('Batch found:', batch.name);

  // Fetch all participants
  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*')
    .eq('batch_id', batchId)
    .order('name');

  if (participantsError || !participants || participants.length === 0) {
    console.error('Participants fetch error:', participantsError);
    throw new Error('Tidak ada peserta dalam batch ini');
  }

  console.log(`Found ${participants.length} participants`);

  // Generate first LJK
  const firstResult = await generateLJK(participants[0], batch.name, options);
  const pdf = firstResult.pdf;

  // Add remaining participants
  for (let i = 1; i < participants.length; i++) {
    const result = await generateLJK(participants[i], batch.name, options);
    
    // Merge PDFs by copying pages
    const tempPdf = result.pdf;
    const pageCount = tempPdf.getNumberOfPages();
    
    for (let page = 1; page <= pageCount; page++) {
      // Add new page to main PDF
      pdf.addPage();
      
      // Note: jsPDF doesn't support direct page copying
      // We need to regenerate on the new page
      // For simplicity, we'll generate each participant's LJK separately
    }
  }

  // Actually, let's use a better approach - generate all in one PDF
  const bulkPdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: options.paperSize || 'a4'
  });

  let isFirstPage = true;

  for (const participant of participants) {
    if (!isFirstPage) {
      bulkPdf.addPage();
    }
    isFirstPage = false;

    // Generate LJK content for this participant
    const pageWidth = bulkPdf.internal.pageSize.getWidth();
    const pageHeight = bulkPdf.internal.pageSize.getHeight();
    const margin = 10;
    const contentWidth = pageWidth - (2 * margin);
    const columns = options.columns || 4;
    const bubbleSize = options.bubbleSize || 3;

    // Draw alignment marks
    drawAlignmentMarks(bulkPdf, margin, pageHeight);

    // Header
    let yPos = margin + 8;
    bulkPdf.setFontSize(18);
    bulkPdf.setFont('helvetica', 'bold');
    bulkPdf.text('MMPI-2 ANSWER SHEET', margin, yPos);
    
    yPos += 6;
    bulkPdf.setFontSize(10);
    bulkPdf.setFont('helvetica', 'normal');
    bulkPdf.text('Lembar Jawaban Komputer (LJK)', margin, yPos);

    // Participant info
    yPos += 10;
    const infoBoxHeight = 25;
    bulkPdf.setDrawColor(0);
    bulkPdf.setLineWidth(0.3);
    bulkPdf.rect(margin, yPos, contentWidth * 0.65, infoBoxHeight);

    bulkPdf.setFontSize(9);
    const infoYStart = yPos + 5;
    bulkPdf.text(`Nama: ${participant.name}`, margin + 3, infoYStart);
    bulkPdf.text(`ID Peserta: ${participant.id.substring(0, 8)}`, margin + 3, infoYStart + 5);
    bulkPdf.text(`Batch: ${batch.name}`, margin + 3, infoYStart + 10);
    bulkPdf.text(`Token: ${participant.test_token}`, margin + 3, infoYStart + 15);

    // QR Code placeholder
    const qrSize = infoBoxHeight;
    const qrX = pageWidth - margin - qrSize;
    bulkPdf.rect(qrX, yPos, qrSize, qrSize);
    bulkPdf.setFontSize(8);
    bulkPdf.text('QR Code', qrX + qrSize / 2, yPos + qrSize / 2, { align: 'center' });

    // Instructions
    yPos += infoBoxHeight + 8;
    bulkPdf.setFontSize(8);
    bulkPdf.setFont('helvetica', 'italic');
    bulkPdf.text('Petunjuk: Hitamkan bulatan dengan pensil 2B. Jangan melipat atau mengotori lembar ini.', margin, yPos);

    // Answer bubbles
    yPos += 8;
    const questionsPerColumn = Math.ceil(567 / columns);
    const columnWidth = contentWidth / columns;
    const bubbleSpacing = 6;

    for (let col = 0; col < columns; col++) {
      const colX = margin + (col * columnWidth);
      let colY = yPos;

      bulkPdf.setFontSize(7);
      bulkPdf.setFont('helvetica', 'bold');
      bulkPdf.text('No.', colX + 2, colY);
      bulkPdf.text('T', colX + 12, colY);
      bulkPdf.text('F', colX + 18, colY);
      
      colY += 3;
      bulkPdf.setLineWidth(0.1);
      bulkPdf.line(colX, colY, colX + columnWidth - 2, colY);
      colY += 2;

      bulkPdf.setFont('helvetica', 'normal');
      bulkPdf.setFontSize(6);

      for (let i = 0; i < questionsPerColumn; i++) {
        const questionNum = (col * questionsPerColumn) + i + 1;
        if (questionNum > 567) break;

        bulkPdf.text(questionNum.toString(), colX + 2, colY + 2);
        bulkPdf.circle(colX + 12, colY + 1, bubbleSize / 2);
        bulkPdf.circle(colX + 18, colY + 1, bubbleSize / 2);

        colY += bubbleSpacing;

        if (colY > pageHeight - margin - 10 && questionNum < 567) {
          bulkPdf.addPage();
          drawAlignmentMarks(bulkPdf, margin, pageHeight);
          colY = margin + 10;
          
          bulkPdf.setFontSize(7);
          bulkPdf.setFont('helvetica', 'bold');
          bulkPdf.text('No.', colX + 2, colY);
          bulkPdf.text('T', colX + 12, colY);
          bulkPdf.text('F', colX + 18, colY);
          colY += 3;
          bulkPdf.line(colX, colY, colX + columnWidth - 2, colY);
          colY += 2;
          bulkPdf.setFont('helvetica', 'normal');
          bulkPdf.setFontSize(6);
        }
      }
    }

    // Footer
    bulkPdf.setFontSize(7);
    bulkPdf.text(
      `LJK-${participant.test_token}`,
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );
  }

  const filename = `LJK_Batch_${batch.name.replace(/\s+/g, '_')}_${participants.length}_peserta.pdf`;

  console.log('Bulk LJK generated successfully:', filename);
  return { pdf: bulkPdf, filename };
}

/**
 * Draw alignment marks untuk OMR scanning
 */
function drawAlignmentMarks(pdf: jsPDF, margin: number, pageHeight: number): void {
  const markSize = 5;
  const pageWidth = pdf.internal.pageSize.getWidth();

  pdf.setFillColor(0, 0, 0);
  
  // Top-left
  pdf.rect(margin, margin, markSize, markSize, 'F');
  
  // Top-right
  pdf.rect(pageWidth - margin - markSize, margin, markSize, markSize, 'F');
  
  // Bottom-left
  pdf.rect(margin, pageHeight - margin - markSize, markSize, markSize, 'F');
  
  // Bottom-right
  pdf.rect(pageWidth - margin - markSize, pageHeight - margin - markSize, markSize, markSize, 'F');
}

/**
 * Download PDF ke browser
 */
export function downloadPDF(pdf: jsPDF, filename: string): void {
  console.log('Downloading PDF:', filename);
  try {
    pdf.save(filename);
    console.log('PDF download initiated successfully');
  } catch (error) {
    console.error('Error downloading PDF:', error);
    throw error;
  }
}

/**
 * Get PDF as blob untuk upload atau preview
 */
export function getPDFBlob(pdf: jsPDF): Blob {
  return pdf.output('blob');
}
