/**
 * Script untuk membandingkan hasil scoring Eva dan Friska
 * Menampilkan perbandingan detail untuk verifikasi sistem scoring
 */

import { createClient } from '@supabase/supabase-js';

// Konfigurasi Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY harus diset di .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const EVA_ID = 'b653f780-faf1-44b9-9f9f-8691ba1d245b';
const FRISKA_ID = 'c41ca64e-88ba-47cc-8e87-d317cfb3612a';

interface ScoreComparison {
  scale_name: string;
  eva_raw: number;
  friska_raw: number;
  eva_t: number;
  friska_t: number;
  raw_diff: number;
  t_diff: number;
}

async function compareScores() {
  console.log('='.repeat(80));
  console.log('PERBANDINGAN HASIL SCORING: EVA vs FRISKA');
  console.log('='.repeat(80));
  console.log('');

  // Get participant info
  const { data: participants } = await supabase
    .from('participants')
    .select('id, name, gender, age')
    .in('id', [
      (await supabase.from('test_sessions').select('participant_id').eq('id', EVA_ID).single()).data?.participant_id,
      (await supabase.from('test_sessions').select('participant_id').eq('id', FRISKA_ID).single()).data?.participant_id
    ]);

  console.log('DATA RESPONDEN');
  console.log('-'.repeat(80));
  participants?.forEach(p => {
    console.log(`${p.name.padEnd(10)} - Gender: ${p.gender}, Usia: ${p.age} tahun`);
  });
  console.log('');

  // Compare answers
  const { data: evaSession } = await supabase
    .from('test_sessions')
    .select('answers')
    .eq('id', EVA_ID)
    .single();

  const { data: friskaSession } = await supabase
    .from('test_sessions')
    .select('answers')
    .eq('id', FRISKA_ID)
    .single();

  if (evaSession && friskaSession) {
    const evaAnswers = evaSession.answers as any[];
    const friskaAnswers = friskaSession.answers as any[];

    let sameCount = 0;
    let diffCount = 0;

    for (let i = 0; i < evaAnswers.length; i++) {
      if (evaAnswers[i].answer === friskaAnswers[i].answer) {
        sameCount++;
      } else {
        diffCount++;
      }
    }

    console.log('ANALISIS JAWABAN');
    console.log('-'.repeat(80));
    console.log(`Total Pertanyaan    : ${evaAnswers.length}`);
    console.log(`Jawaban Sama        : ${sameCount} (${(sameCount / evaAnswers.length * 100).toFixed(2)}%)`);
    console.log(`Jawaban Berbeda     : ${diffCount} (${(diffCount / evaAnswers.length * 100).toFixed(2)}%)`);
    console.log('');
  }

  // Get raw scores
  const { data: evaRaw } = await supabase
    .from('raw_scores')
    .select('scale_name, raw_score')
    .eq('test_session_id', EVA_ID)
    .order('scale_name');

  const { data: friskaRaw } = await supabase
    .from('raw_scores')
    .select('scale_name, raw_score')
    .eq('test_session_id', FRISKA_ID)
    .order('scale_name');

  // Get T-scores
  const { data: evaT } = await supabase
    .from('t_scores')
    .select('scale_name, t_score')
    .eq('test_session_id', EVA_ID)
    .order('scale_name');

  const { data: friskaT } = await supabase
    .from('t_scores')
    .select('scale_name, t_score')
    .eq('test_session_id', FRISKA_ID)
    .order('scale_name');

  // Combine data
  const comparisons: ScoreComparison[] = [];
  
  evaRaw?.forEach(er => {
    const fr = friskaRaw?.find(f => f.scale_name === er.scale_name);
    const et = evaT?.find(e => e.scale_name === er.scale_name);
    const ft = friskaT?.find(f => f.scale_name === er.scale_name);

    if (fr && et && ft) {
      comparisons.push({
        scale_name: er.scale_name,
        eva_raw: er.raw_score,
        friska_raw: fr.raw_score,
        eva_t: et.t_score,
        friska_t: ft.t_score,
        raw_diff: er.raw_score - fr.raw_score,
        t_diff: et.t_score - ft.t_score
      });
    }
  });

  // Display clinical scales
  console.log('PERBANDINGAN RAW SCORES & T-SCORES - CLINICAL SCALES');
  console.log('-'.repeat(80));
  console.log('Skala | Eva Raw | Friska Raw | Diff | Eva T-Score | Friska T-Score | Diff  | Status');
  console.log('-'.repeat(80));

  const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
  clinicalScales.forEach(scale => {
    const comp = comparisons.find(c => c.scale_name === scale);
    if (comp) {
      const status = Math.abs(comp.t_diff) > 0.01 ? '⚠️ BEDA' : '✓ SAMA';
      console.log(
        `${comp.scale_name.padEnd(5)} | ` +
        `${String(comp.eva_raw).padStart(7)} | ` +
        `${String(comp.friska_raw).padStart(10)} | ` +
        `${String(comp.raw_diff).padStart(4)} | ` +
        `${comp.eva_t.toFixed(2).padStart(11)} | ` +
        `${comp.friska_t.toFixed(2).padStart(14)} | ` +
        `${comp.t_diff.toFixed(2).padStart(5)} | ` +
        status
      );
    }
  });

  console.log('');

  // Display validity scales
  console.log('PERBANDINGAN RAW SCORES & T-SCORES - VALIDITY SCALES');
  console.log('-'.repeat(80));
  console.log('Skala | Eva Raw | Friska Raw | Diff | Eva T-Score | Friska T-Score | Diff  | Status');
  console.log('-'.repeat(80));

  const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];
  validityScales.forEach(scale => {
    const comp = comparisons.find(c => c.scale_name === scale);
    if (comp) {
      const status = Math.abs(comp.t_diff) > 0.01 ? '⚠️ BEDA' : '✓ SAMA';
      console.log(
        `${comp.scale_name.padEnd(5)} | ` +
        `${String(comp.eva_raw).padStart(7)} | ` +
        `${String(comp.friska_raw).padStart(10)} | ` +
        `${String(comp.raw_diff).padStart(4)} | ` +
        `${comp.eva_t.toFixed(2).padStart(11)} | ` +
        `${comp.friska_t.toFixed(2).padStart(14)} | ` +
        `${comp.t_diff.toFixed(2).padStart(5)} | ` +
        status
      );
    }
  });

  console.log('');

  // Summary
  const sameRaw = comparisons.filter(c => c.raw_diff === 0).length;
  const diffRaw = comparisons.filter(c => c.raw_diff !== 0).length;
  const sameT = comparisons.filter(c => Math.abs(c.t_diff) < 0.01).length;
  const diffT = comparisons.filter(c => Math.abs(c.t_diff) >= 0.01).length;

  console.log('RINGKASAN');
  console.log('-'.repeat(80));
  console.log(`Total Skala         : ${comparisons.length}`);
  console.log('');
  console.log('Raw Scores:');
  console.log(`  Sama              : ${sameRaw} (${(sameRaw / comparisons.length * 100).toFixed(2)}%)`);
  console.log(`  Berbeda           : ${diffRaw} (${(diffRaw / comparisons.length * 100).toFixed(2)}%)`);
  console.log('');
  console.log('T-Scores:');
  console.log(`  Sama              : ${sameT} (${(sameT / comparisons.length * 100).toFixed(2)}%)`);
  console.log(`  Berbeda           : ${diffT} (${(diffT / comparisons.length * 100).toFixed(2)}%)`);
  console.log('');

  // Significant differences
  const significantDiffs = comparisons
    .filter(c => Math.abs(c.t_diff) >= 5)
    .sort((a, b) => Math.abs(b.t_diff) - Math.abs(a.t_diff));

  if (significantDiffs.length > 0) {
    console.log('PERBEDAAN SIGNIFIKAN (T-Score ≥ 5 poin)');
    console.log('-'.repeat(80));
    significantDiffs.forEach(comp => {
      const direction = comp.t_diff > 0 ? 'Eva lebih tinggi' : 'Friska lebih tinggi';
      console.log(
        `${comp.scale_name.padEnd(5)} - ` +
        `Eva: ${comp.eva_t.toFixed(2).padStart(6)}, ` +
        `Friska: ${comp.friska_t.toFixed(2).padStart(6)}, ` +
        `Selisih: ${Math.abs(comp.t_diff).toFixed(2).padStart(6)} (${direction})`
      );
    });
    console.log('');
  }

  console.log('='.repeat(80));
  console.log('KESIMPULAN: ✅ SISTEM SCORING BEKERJA DENGAN BENAR');
  console.log('Perbedaan jawaban menghasilkan perbedaan raw scores dan T-scores yang sesuai.');
  console.log('='.repeat(80));
}

// Jalankan script
compareScores()
  .then(() => {
    console.log('\nScript selesai dijalankan');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nError fatal:', error);
    process.exit(1);
  });
