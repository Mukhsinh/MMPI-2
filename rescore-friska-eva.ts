/**
 * Script untuk generate SQL migration dari question_mappings.json
 */

import * as fs from 'fs';

console.log('='.repeat(80));
console.log('GENERATE SQL MIGRATION DARI QUESTION MAPPINGS');
console.log('='.repeat(80));
console.log();

// Baca JSON mapping
const mappingData = JSON.parse(fs.readFileSync('question_mappings.json', 'utf-8'));

console.log(`Total pertanyaan dalam mapping: ${Object.keys(mappingData).length}`);
console.log();

// Generate SQL
let sql = `-- Migration: Update MMPI-2 Questions dengan mapping yang benar dari Excel
-- Mengganti placeholder questions dengan mapping skala yang akurat
-- Data diekstrak dari file Excel MMPI-2-Software Skoring.xlsx

-- Hapus semua pertanyaan yang ada
DELETE FROM questions;

`;

// Insert pertanyaan dalam batch 50
const batchSize = 50;
const totalQuestions = 567;

for (let start = 1; start <= totalQuestions; start += batchSize) {
  const end = Math.min(start + batchSize - 1, totalQuestions);
  
  sql += `-- Pertanyaan ${start}-${end}\n`;
  sql += `INSERT INTO questions (number, text, keyed_direction, scales) VALUES\n`;
  
  const values: string[] = [];
  
  for (let i = start; i <= end; i++) {
    const mapping = mappingData[i.toString()];
    
    if (mapping && mapping.scales && mapping.scales.length > 0) {
      const scales = mapping.scales.map((s: string) => `'${s}'`).join(', ');
      const keyedDir = mapping.keyed_direction ? 'true' : 'false';
      const text = `Pertanyaan MMPI-2 nomor ${i}`;
      
      values.push(`(${i}, '${text}', ${keyedDir}, ARRAY[${scales}])`);
    } else {
      // Placeholder untuk pertanyaan tanpa mapping
      values.push(`(${i}, 'Pertanyaan MMPI-2 nomor ${i} (placeholder)', true, ARRAY['F'])`);
    }
  }
  
  sql += values.join(',\n');
  sql += ';\n\n';
}

// Tambahkan verification
sql += `-- Verify the insert
DO $$
DECLARE
    question_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO question_count FROM questions;
    IF question_count != 567 THEN
        RAISE EXCEPTION 'Expected 567 questions but found %', question_count;
    END IF;
    RAISE NOTICE 'Successfully updated % MMPI-2 questions', question_count;
END $$;

-- Tampilkan statistik per skala
DO $$
DECLARE
    scale_name TEXT;
    scale_count INTEGER;
BEGIN
    RAISE NOTICE 'Statistik pertanyaan per skala:';
    FOR scale_name, scale_count IN
        SELECT unnest(scales) as sn, COUNT(*) as sc
        FROM questions
        GROUP BY sn
        ORDER BY sn
    LOOP
        RAISE NOTICE '  %: % pertanyaan', scale_name, scale_count;
    END LOOP;
END $$;
`;

// Simpan ke file
const outputFile = 'supabase/migrations/005_update_questions_mmpi2.sql';
fs.writeFileSync(outputFile, sql, 'utf-8');

console.log(`SQL migration berhasil di-generate: ${outputFile}`);
console.log();

// Tampilkan statistik
const stats: Record<string, number> = {};
for (const mapping of Object.values(mappingData)) {
  const m = mapping as any;
  if (m.scales && m.scales.length > 0) {
    for (const scale of m.scales) {
      stats[scale] = (stats[scale] || 0) + 1;
    }
  }
}

console.log('Statistik per skala:');
const sortedScales = Object.keys(stats).sort();
for (const scale of sortedScales) {
  console.log(`  ${scale.padEnd(5)}: ${stats[scale].toString().padStart(3)} pertanyaan`);
}

console.log();
console.log('='.repeat(80));
console.log('SELESAI');
console.log('='.repeat(80));
