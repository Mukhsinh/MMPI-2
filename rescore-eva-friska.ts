/**
 * Script untuk re-score Eva dan Friska setelah update mapping pertanyaan
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('='.repeat(80));
console.log('RE-SCORING EVA DAN FRISKA');
console.log('='.repeat(80));
console.log();

async function rescoreTestSession(sessionId: string, name: string) {
  console.log(`Re-scoring ${name}...`);
  
  // Panggil fungsi scoring dari database
  const { data, error } = await supabase.rpc('score_test_session', {
    p_test_session_id: sessionId
  });
  
  if (error) {
    console.error(`Error re-scoring ${name}:`, error);
    return false;
  }
  
  console.log(`${name} berhasil di-score ulang`);
  return true;
}

async function compareResults() {
  // Ambil hasil scoring Eva dan Friska
  const { data: evaScores } = await supabase
    .from('t_scores')
    .select('scale_name, raw_score, t_score')
    .eq('test_session_id', 'b653f780-faf1-44b9-9f9f-8691ba1d245b')
    .order('scale_name');
  
  const { data: friskaScores } = await supabase
    .from('t_scores')
    .select('scale_name, raw_score, t_score')
    .eq('test_session_id', 'c41ca64e-88ba-47cc-8e87-d317cfb3612a')
    .order('scale_name');
  
  console.log();
  console.log('='.repeat(80));
  console.log('PERBANDINGAN HASIL SCORING');
  console.log('='.repeat(80));
  console.log();
  
  console.log('Skala'.padEnd(10) + 'Eva Raw'.padEnd(12) + 'Friska Raw'.padEnd(12) + 
              'Eva T'.padEnd(12) + 'Friska T'.padEnd(12) + 'Status');
  console.log('-'.repeat(80));
  
  const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
  
  for (const scale of clinicalScales) {
    const eva = evaScores?.find(s => s.scale_name === scale);
    const friska = friskaScores?.find(s => s.scale_name === scale);
    
    if (eva && friska) {
      const status = eva.t_score === friska.t_score ? 'IDENTIK' : 'BERBEDA';
      console.log(
        scale.padEnd(10) +
        eva.raw_score.toString().padEnd(12) +
        friska.raw_score.toString().padEnd(12) +
        eva.t_score.toFixed(2).padEnd(12) +
        friska.t_score.toFixed(2).padEnd(12) +
        status
      );
    }
  }
  
  console.log();
  console.log('Skala Validity:');
  console.log('-'.repeat(80));
  
  const validityScales = ['L', 'F', 'K'];
  
  for (const scale of validityScales) {
    const eva = evaScores?.find(s => s.scale_name === scale);
    const friska = friskaScores?.find(s => s.scale_name === scale);
    
    if (eva && friska) {
      const status = eva.t_score === friska.t_score ? 'IDENTIK' : 'BERBEDA';
      console.log(
        scale.padEnd(10) +
        eva.raw_score.toString().padEnd(12) +
        friska.raw_score.toString().padEnd(12) +
        eva.t_score.toFixed(2).padEnd(12) +
        friska.t_score.toFixed(2).padEnd(12) +
        status
      );
    }
  }
}

async function main() {
  // Re-score Eva
  await rescoreTestSession('b653f780-faf1-44b9-9f9f-8691ba1d245b', 'Eva');
  
  // Re-score Friska
  await rescoreTestSession('c41ca64e-88ba-47cc-8e87-d317cfb3612a', 'Friska');
  
  // Bandingkan hasil
  await compareResults();
  
  console.log();
  console.log('='.repeat(80));
  console.log('SELESAI');
  console.log('='.repeat(80));
}

main().catch(console.error);
