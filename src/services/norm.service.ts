import { supabase, getAuthenticatedUser } from '../lib/supabase';

export interface NormConversion {
  raw_score: number;
  t_score: number;
}

export interface NormTable {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'all';
  age_min: number;
  age_max: number;
  population_type: string;
  scale_name: string;
  conversion_data: NormConversion[];
  version: number | null;
  created_at: string | null;
  created_by: string | null;
}

export interface KCorrectionConfig {
  scale_name: string;
  k_factor: number;
  enabled: boolean;
}

export interface NormTableUpload {
  name: string;
  gender: 'male' | 'female' | 'all';
  age_min: number;
  age_max: number;
  population_type: string;
  scale_name: string;
  conversion_data: NormConversion[];
}

/**
 * Validasi format norm table
 * Requirements: 10.1
 */
export function validateNormTable(normTable: NormTableUpload): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validasi required fields
  if (!normTable.name || normTable.name.trim() === '') {
    errors.push('Nama norm table harus diisi');
  }

  if (!['male', 'female', 'all'].includes(normTable.gender)) {
    errors.push('Gender harus male, female, atau all');
  }

  if (normTable.age_min < 0 || normTable.age_min > 150) {
    errors.push('Usia minimum tidak valid');
  }

  if (normTable.age_max < normTable.age_min || normTable.age_max > 150) {
    errors.push('Usia maksimum harus lebih besar dari usia minimum');
  }

  if (!normTable.population_type || normTable.population_type.trim() === '') {
    errors.push('Tipe populasi harus diisi');
  }

  if (!normTable.scale_name || normTable.scale_name.trim() === '') {
    errors.push('Nama skala harus diisi');
  }

  // Validasi conversion data
  if (!Array.isArray(normTable.conversion_data) || normTable.conversion_data.length === 0) {
    errors.push('Data konversi harus berupa array dan tidak boleh kosong');
  } else {
    // Validasi setiap entry dalam conversion data
    for (let i = 0; i < normTable.conversion_data.length; i++) {
      const entry = normTable.conversion_data[i];
      
      if (typeof entry.raw_score !== 'number' || entry.raw_score < 0) {
        errors.push(`Entry ${i + 1}: Raw score harus berupa angka non-negatif`);
      }
      
      if (typeof entry.t_score !== 'number' || entry.t_score < 0 || entry.t_score > 120) {
        errors.push(`Entry ${i + 1}: T-score harus berupa angka antara 0-120`);
      }
    }

    // Validasi bahwa raw scores terurut ascending
    for (let i = 1; i < normTable.conversion_data.length; i++) {
      if (normTable.conversion_data[i].raw_score <= normTable.conversion_data[i - 1].raw_score) {
        errors.push('Raw scores harus terurut ascending dan tidak boleh duplikat');
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Upload norm table baru ke database
 * Requirements: 10.1
 */
export async function uploadNormTable(normTable: NormTableUpload): Promise<NormTable> {
  // Validasi format
  const validation = validateNormTable(normTable);
  if (!validation.valid) {
    throw new Error(`Validasi gagal: ${validation.errors.join(', ')}`);
  }

  // Get current user
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  // Check if norm table with same criteria already exists
  const { data: existing } = await supabase
    .from('norm_tables')
    .select('id, version')
    .eq('gender', normTable.gender)
    .eq('age_min', normTable.age_min)
    .eq('age_max', normTable.age_max)
    .eq('population_type', normTable.population_type)
    .eq('scale_name', normTable.scale_name)
    .order('version', { ascending: false })
    .limit(1)
    .single();

  const newVersion = existing ? (existing.version || 0) + 1 : 1;

  // Insert new norm table
  const { data, error } = await supabase
    .from('norm_tables')
    .insert({
      name: normTable.name,
      gender: normTable.gender,
      age_min: normTable.age_min,
      age_max: normTable.age_max,
      population_type: normTable.population_type,
      scale_name: normTable.scale_name,
      conversion_data: normTable.conversion_data as any,
      version: newVersion,
      created_by: user.id
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal upload norm table: ${error.message}`);
  }

  return {
    ...data,
    conversion_data: data.conversion_data as unknown as NormConversion[]
  } as NormTable;
}

/**
 * Get all norm tables
 */
export async function getNormTables(): Promise<NormTable[]> {
  const { data, error } = await supabase
    .from('norm_tables')
    .select('*')
    .order('scale_name', { ascending: true })
    .order('gender', { ascending: true })
    .order('version', { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil norm tables: ${error.message}`);
  }

  return (data || []).map(item => ({
    ...item,
    conversion_data: item.conversion_data as unknown as NormConversion[]
  })) as NormTable[];
}

/**
 * Get norm table by ID
 */
export async function getNormTableById(id: string): Promise<NormTable> {
  const { data, error } = await supabase
    .from('norm_tables')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw new Error(`Gagal mengambil norm table: ${error.message}`);
  }

  return {
    ...data,
    conversion_data: data.conversion_data as unknown as NormConversion[]
  } as NormTable;
}

/**
 * Get norm tables for specific demographics
 * Requirements: 10.5
 */
export async function getNormTableForDemographics(
  gender: 'male' | 'female',
  age: number,
  scaleName: string
): Promise<NormTable | null> {
  const { data, error } = await supabase
    .from('norm_tables')
    .select('*')
    .eq('scale_name', scaleName)
    .or(`gender.eq.${gender},gender.eq.all`)
    .lte('age_min', age)
    .gte('age_max', age)
    .order('version', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    throw new Error(`Gagal mengambil norm table: ${error.message}`);
  }

  return data ? {
    ...data,
    conversion_data: data.conversion_data as unknown as NormConversion[]
  } as NormTable : null;
}

/**
 * Update scoring rules (create new version)
 * Requirements: 10.3
 */
export async function updateScoringRules(
  normTableId: string,
  newConversionData: NormConversion[]
): Promise<NormTable> {
  // Get existing norm table
  const existingTable = await getNormTableById(normTableId);

  // Validate new conversion data
  const validation = validateNormTable({
    ...existingTable,
    conversion_data: newConversionData
  });

  if (!validation.valid) {
    throw new Error(`Validasi gagal: ${validation.errors.join(', ')}`);
  }

  // Create new version (don't modify existing)
  const newNormTable: NormTableUpload = {
    name: existingTable.name,
    gender: existingTable.gender as 'male' | 'female' | 'all',
    age_min: existingTable.age_min,
    age_max: existingTable.age_max,
    population_type: existingTable.population_type,
    scale_name: existingTable.scale_name,
    conversion_data: newConversionData
  };

  return await uploadNormTable(newNormTable);
}

/**
 * K-correction configuration storage
 * In a real implementation, this would be stored in database
 * For now, we use a simple in-memory store
 */
let kCorrectionConfig: Map<string, KCorrectionConfig> = new Map([
  ['Hs', { scale_name: 'Hs', k_factor: 0.5, enabled: true }],
  ['Pd', { scale_name: 'Pd', k_factor: 0.4, enabled: true }],
  ['Pt', { scale_name: 'Pt', k_factor: 1.0, enabled: true }],
  ['Sc', { scale_name: 'Sc', k_factor: 1.0, enabled: true }],
  ['Ma', { scale_name: 'Ma', k_factor: 0.2, enabled: true }]
]);

/**
 * Configure K-correction factors
 * Requirements: 10.4
 */
export function configureKCorrection(config: KCorrectionConfig): void {
  // Validate scale name
  const validScales = ['Hs', 'Pd', 'Pt', 'Sc', 'Ma'];
  if (!validScales.includes(config.scale_name)) {
    throw new Error(`Skala ${config.scale_name} tidak mendukung K-correction`);
  }

  // Validate k_factor
  if (typeof config.k_factor !== 'number' || config.k_factor < 0 || config.k_factor > 2) {
    throw new Error('K-factor harus berupa angka antara 0-2');
  }

  kCorrectionConfig.set(config.scale_name, config);
}

/**
 * Get K-correction configuration for a scale
 * Requirements: 10.4
 */
export function getKCorrectionConfig(scaleName: string): KCorrectionConfig | null {
  return kCorrectionConfig.get(scaleName) || null;
}

/**
 * Get all K-correction configurations
 */
export function getAllKCorrectionConfigs(): KCorrectionConfig[] {
  return Array.from(kCorrectionConfig.values());
}

/**
 * Preview norm table application
 * Requirements: 10.6
 */
export function previewNormTableApplication(
  rawScore: number,
  normTable: NormTable,
  kScore?: number
): { t_score: number; k_corrected_raw_score?: number } {
  let effectiveRawScore = rawScore;

  // Apply K-correction if applicable
  const kConfig = getKCorrectionConfig(normTable.scale_name);
  if (kConfig && kConfig.enabled && kScore !== undefined) {
    const kCorrection = Math.round(kScore * kConfig.k_factor);
    effectiveRawScore = rawScore + kCorrection;
  }

  // Find T-score using interpolation
  const conversionData = normTable.conversion_data;
  
  // If raw score is below minimum
  if (effectiveRawScore <= conversionData[0].raw_score) {
    return {
      t_score: conversionData[0].t_score,
      k_corrected_raw_score: kScore !== undefined ? effectiveRawScore : undefined
    };
  }

  // If raw score is above maximum
  if (effectiveRawScore >= conversionData[conversionData.length - 1].raw_score) {
    return {
      t_score: conversionData[conversionData.length - 1].t_score,
      k_corrected_raw_score: kScore !== undefined ? effectiveRawScore : undefined
    };
  }

  // Find the two points to interpolate between
  for (let i = 0; i < conversionData.length - 1; i++) {
    const lower = conversionData[i];
    const upper = conversionData[i + 1];

    if (effectiveRawScore >= lower.raw_score && effectiveRawScore <= upper.raw_score) {
      // Linear interpolation
      const ratio = (effectiveRawScore - lower.raw_score) / (upper.raw_score - lower.raw_score);
      const t_score = lower.t_score + ratio * (upper.t_score - lower.t_score);

      return {
        t_score: Math.round(t_score * 100) / 100, // Round to 2 decimal places
        k_corrected_raw_score: kScore !== undefined ? effectiveRawScore : undefined
      };
    }
  }

  // Fallback (should not reach here)
  return {
    t_score: conversionData[0].t_score,
    k_corrected_raw_score: kScore !== undefined ? effectiveRawScore : undefined
  };
}

/**
 * Delete norm table (soft delete by marking as inactive)
 * Note: We don't actually delete to preserve historical data
 */
export async function deleteNormTable(_id: string): Promise<void> {
  // In a real implementation, we would add an 'active' flag to the table
  // For now, we just prevent deletion
  throw new Error('Norm tables tidak dapat dihapus untuk menjaga integritas data historis');
}

/**
 * Get version history for a norm table
 * Requirements: 10.7
 */
export async function getNormTableVersionHistory(
  gender: 'male' | 'female' | 'all',
  ageMin: number,
  ageMax: number,
  populationType: string,
  scaleName: string
): Promise<NormTable[]> {
  const { data, error } = await supabase
    .from('norm_tables')
    .select('*')
    .eq('gender', gender)
    .eq('age_min', ageMin)
    .eq('age_max', ageMax)
    .eq('population_type', populationType)
    .eq('scale_name', scaleName)
    .order('version', { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil version history: ${error.message}`);
  }

  return (data || []).map(item => ({
    ...item,
    conversion_data: item.conversion_data as unknown as NormConversion[]
  })) as NormTable[];
}

/**
 * Get specific version of a norm table
 * Requirements: 10.7
 */
export async function getNormTableVersion(
  gender: 'male' | 'female' | 'all',
  ageMin: number,
  ageMax: number,
  populationType: string,
  scaleName: string,
  version: number
): Promise<NormTable | null> {
  const { data, error } = await supabase
    .from('norm_tables')
    .select('*')
    .eq('gender', gender)
    .eq('age_min', ageMin)
    .eq('age_max', ageMax)
    .eq('population_type', populationType)
    .eq('scale_name', scaleName)
    .eq('version', version)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw new Error(`Gagal mengambil norm table version: ${error.message}`);
  }

  return data ? {
    ...data,
    conversion_data: data.conversion_data as unknown as NormConversion[]
  } as NormTable : null;
}

/**
 * Verify that historical data is not affected by scoring rule changes
 * This function checks that all existing t_scores in the database
 * still reference valid norm_table_ids
 * Requirements: 10.3
 */
export async function verifyHistoricalDataIntegrity(): Promise<{
  valid: boolean;
  orphanedScores: number;
}> {
  // Check for t_scores that reference non-existent norm tables
  const { data, error } = await supabase
    .from('t_scores')
    .select('id, norm_table_id')
    .not('norm_table_id', 'is', null);

  if (error) {
    throw new Error(`Gagal verifikasi integritas data: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return { valid: true, orphanedScores: 0 };
  }

  // Check each norm_table_id still exists
  const normTableIds = [...new Set(data.map(s => s.norm_table_id).filter((normId): normId is string => normId !== null))];
  const { data: existingTables, error: tableError } = await supabase
    .from('norm_tables')
    .select('id')
    .in('id', normTableIds);

  if (tableError) {
    throw new Error(`Gagal verifikasi norm tables: ${tableError.message}`);
  }

  const existingIds = new Set(existingTables?.map(t => t.id) || []);
  const orphanedScores = data.filter(s => s.norm_table_id && !existingIds.has(s.norm_table_id)).length;

  return {
    valid: orphanedScores === 0,
    orphanedScores
  };
}
