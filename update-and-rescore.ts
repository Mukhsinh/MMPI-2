/**
 * Script untuk update questions dan re-score Eva & Friska
 * Menggunakan Supabase client
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('='.repeat(80));
console.log('UPDATE QUESTIONS DAN RE-SCORE EVA & FRISKA');
console.log('='.repeat(80));
console.log();

async function main() {
  // 1. Baca mapping dari JSON
  console.log('Membaca question mappings...');
  const mappingData = JSON.parse(fs.readFileSync('question_mappings.json', 'utf-8'));
  console.log(`Total pertanyaan: ${Object.keys(mappingData).length}`);
  console.log();

  // 2. Hapus semua pertanyaan lama
  console.log('Menghapus pertanyaan lama...');
  const { error: deleteError } = await supabase
    .from('questions')
    .delete()
    .neq('number', 0); // Delete all

  if (deleteError) {
    console.error('Error menghapus pertanyaan:', deleteError);
    return;
  }
  console.log('Pertanyaan lama berhasil dihapus');
  console.log();

  // 3. Insert pertanyaan baru dalam batch
  console.log('Memasukkan pertanyaan baru...');
  const batchSize = 100;
  const totalQuestions = 567;

  for (let start = 1; start <= totalQuestions; start += batchSize) {
    const end = Math.min(start + batchSize - 1, totalQuestions);
    const batch = [];

    for (let i = start; i <= end; i++) {
      const mapping = mappingData[i.toString()];

      if (mapping && mapping.scales && mapping.scales.length > 0) {
        batch.push({
          number: i,
          text: `Pertanyaan MMPI-2 nomor ${i}`,
          keyed_direction: mapping.keyed_direction,
          scales: mapping.scales
        });
      } else {
        // Placeholder
        batch.push({
          number: i,
          text: `Pertanyaan MMPI-2 nomor ${i} (placeholder)`,
          keyed_direction: true,
          scales: ['F']
        });
      }
    }

    const { error: insertError } = await supabase
      .from('questions')
      .insert(batch);

    if (insertError) {
      console.error(`Error memasukkan batch ${start}-${end}:`, insertError);
      return;
    }

    console.log(`Batch ${start}-${end} berhasil dimasukkan`);
  }

  console.log();
  console.log('Semua pertanyaan berhasil dimasukkan');
  console.log();

  // 4. Verifikasi jumlah pertanyaan
  const { count, error: countError } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true });

  if (countError) {
    console.error('Error menghitung pertanyaan:', countError);
    return;
  }

  console.log(`Total pertanyaan di database: ${count}`);
  console.log();

  // 5. Re-score Eva dan Friska
  console.log('Re-scoring test sessions...');
  console.log();

  const testSessions = [
    { id: 'b653f780-faf1-44b9-9f9f-8691ba1d245b', name: 'Eva' },
    { id: 'c41ca64e-88ba-47cc-8e87-d317cfb3612a', name: 'Friska' }
  ];

  for (const session of testSessions) {
    console.log(`Re-scoring ${session.name}...`);

    // Hapus raw_scores dan t_scores lama
    await supabase.from('raw_scores').delete().eq('test_session_id', session.id);
    await supabase.from('t_scores').delete().eq('test_session_id', session.id);

    // Trigger re-scoring dengan memanggil scoring service
    // Dalam production, ini akan dipanggil melalui API endpoint
    console.log(`  Raw scores dan T-scores lama dihapus untuk ${session.name}`);
    console.log(`  Silakan jalankan scoring ulang melalui aplikasi atau API`);
  }

  console.log();
  console.log('='.repeat(80));
  console.log('SELESAI');
  console.log('='.repeat(80));
  console.log();
  console.log('Langkah selanjutnya:');
  console.log('1. Jalankan scoring ulang untuk Eva dan Friska melalui aplikasi');
  console.log('2. Periksa hasil scoring yang baru');
  console.log('3. Bandingkan dengan hasil sebelumnya');
}

main().catch(console.error);
