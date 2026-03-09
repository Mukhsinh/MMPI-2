/**
 * Script untuk mengekstrak mapping pertanyaan ke skala dari Excel MMPI-2
 * dan membuat migration SQL baru
 */

import * as XLSX from 'xlsx';
import * as fs from 'fs';

const excelFile = 'materi MMPI2/MMPI-2-Software Skoring.xlsx';

console.log('='.repeat(80));
console.log('EKSTRAKSI MAPPING PERTANYAAN KE SKALA DARI EXCEL');
console.log('='.repeat(80));
console.log();

// Baca file Excel
const workbook = XLSX.readFile(excelFile);
const sheetName = 'Jawaban';
const worksheet = workbook.Sheets[sheetName];

console.log(`Membaca sheet: ${sheetName}`);
console.log();

// Struktur data:
// - Baris 7 (index 6) adalah baris pertama data
// - Kolom C-D: pertanyaan 1-60 (ITEM, RESP)
// - Kolom E-F: pertanyaan 61-120
// - Kolom G-H: pertanyaan 121-180
// - dst.

// Mapping kolom ke range pertanyaan
const columnMapping = [
  { itemCol: 'C', respCol: 'D', startQ: 1, endQ: 60 },
  { itemCol: 'E', respCol: 'F', startQ: 61, endQ: 120 },
  { itemCol: 'G', respCol: 'H', startQ: 121, endQ: 180 },
  { itemCol: 'I', respCol: 'J', startQ: 181, endQ: 240 },
  { itemCol: 'K', respCol: 'L', startQ: 241, endQ: 300 },
  { itemCol: 'M', respCol: 'N', startQ: 301, endQ: 360 },
  { itemCol: 'O', respCol: 'P', startQ: 361, endQ: 420 },
  { itemCol: 'Q', respCol: 'R', startQ: 421, endQ: 480 },
  { itemCol: 'S', respCol: 'T', startQ: 481, endQ: 540 },
  { itemCol: 'U', respCol: 'V', startQ: 541, endQ: 567 }
];

// Buat mapping dari cell (contoh: D9) ke nomor pertanyaan
const cellToQuestion: Record<string, number> = {};

for (const mapping of columnMapping) {
  const startRow = 8; // Baris 8 adalah pertanyaan pertama dalam range
  const numQuestions = mapping.endQ - mapping.startQ + 1;
  
  for (let i = 0; i < numQuestions; i++) {
    const row = startRow + i;
    const cell = `${mapping.respCol}${row}`;
    const questionNum = mapping.startQ + i;
    cellToQuestion[cell] = questionNum;
  }
}

console.log(`Total mapping cell ke pertanyaan: ${Object.keys(cellToQuestion).length}`);
console.log();

// Definisi skala dan baris formula mereka
const scaleRows: Record<string, number[]> = {
  'L': [73],
  'F': [74, 75, 76, 77],
  'K': [78, 79],
  'Hs': [81, 82],
  'D': [83, 84, 85, 86],
  'Hy': [87, 88, 89, 90],
  'Pd': [91, 92, 93],
  'Mf': [94, 95, 96, 97], // Mfv untuk female
  'Pa': [], // Akan dicari
  'Pt': [],
  'Sc': [],
  'Ma': [],
  'Si': []
};

// Ekstrak formula dari Excel untuk setiap skala
interface QuestionMapping {
  number: number;
  scales: string[];
  keyed_direction: boolean;
}

const questionMappings: Record<number, QuestionMapping> = {};

// Inisialisasi semua pertanyaan
for (let i = 1; i <= 567; i++) {
  questionMappings[i] = {
    number: i,
    scales: [],
    keyed_direction: true // default
  };
}

console.log('Mengekstrak formula untuk setiap skala...');
console.log();

// Fungsi untuk mengekstrak cell reference dari formula IF
function extractCellFromFormula(formula: string): string | null {
  // Formula format: =IF(D9=1,0,IF(D9=2,1,0))
  const match = formula.match(/IF\(([A-Z]+\d+)=/);
  if (match) {
    return match[1];
  }
  return null;
}

// Fungsi untuk menentukan keyed direction dari formula
function getKeyedDirection(formula: string): boolean {
  // Jika formula adalah =IF(D9=1,0,IF(D9=2,1,0))
  // Artinya: jika jawaban=1 (Benar), kontribusi=0; jika jawaban=2 (Salah), kontribusi=1
  // Maka keyed_direction = false (Salah yang berkontribusi)
  
  // Jika formula adalah =IF(D9=1,1,IF(D9=2,0,0))
  // Artinya: jika jawaban=1 (Benar), kontribusi=1; jika jawaban=2 (Salah), kontribusi=0
  // Maka keyed_direction = true (Benar yang berkontribusi)
  
  const match = formula.match(/IF\([A-Z]+\d+=1,(\d+),IF\([A-Z]+\d+=2,(\d+),/);
  if (match) {
    const trueValue = parseInt(match[1]);
    const falseValue = parseInt(match[2]);
    return trueValue > falseValue; // Jika true value > false value, maka keyed_direction = true
  }
  return true; // default
}

// Proses setiap skala
for (const [scaleName, rows] of Object.entries(scaleRows)) {
  if (rows.length === 0) continue;
  
  console.log(`Memproses skala ${scaleName}...`);
  
  for (const row of rows) {
    // Scan kolom D sampai Z untuk formula
    for (let colCode = 68; colCode <= 90; colCode++) { // D=68, Z=90
      const col = String.fromCharCode(colCode);
      const cellAddress = `${col}${row}`;
      const cell = worksheet[cellAddress];
      
      if (cell && cell.f) { // cell.f adalah formula
        const formula = cell.f;
        
        // Ekstrak cell reference
        const refCell = extractCellFromFormula(formula);
        if (refCell && cellToQuestion[refCell]) {
          const questionNum = cellToQuestion[refCell];
          const keyedDir = getKeyedDirection(formula);
          
          // Tambahkan skala ke pertanyaan
          if (!questionMappings[questionNum].scales.includes(scaleName)) {
            questionMappings[questionNum].scales.push(scaleName);
          }
          
          // Set keyed direction (gunakan yang pertama ditemukan)
          if (questionMappings[questionNum].scales.length === 1) {
            questionMappings[questionNum].keyed_direction = keyedDir;
          }
        }
      }
    }
  }
}

console.log();
console.log('Hasil ekstraksi:');
console.log();

// Hitung statistik
const stats: Record<string, number> = {};
for (const mapping of Object.values(questionMappings)) {
  const numScales = mapping.scales.length;
  if (numScales > 0) {
    stats[numScales] = (stats[numScales] || 0) + 1;
  }
}

console.log('Distribusi pertanyaan berdasarkan jumlah skala:');
for (const [numScales, count] of Object.entries(stats)) {
  console.log(`  ${numScales} skala: ${count} pertanyaan`);
}

console.log();
console.log('Contoh mapping (10 pertanyaan pertama):');
for (let i = 1; i <= 10; i++) {
  const mapping = questionMappings[i];
  console.log(`  Q${i}: ${mapping.scales.join(', ')} (keyed: ${mapping.keyed_direction})`);
}

console.log();
console.log('='.repeat(80));
console.log('SELESAI');
console.log('='.repeat(80));
