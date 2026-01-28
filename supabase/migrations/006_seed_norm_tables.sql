-- Migration: Seed Default Norm Tables
-- Description: Insert default norm tables untuk male dan female
-- Requirements: 10.2

-- Norm tables untuk Male - Clinical Scales
-- Hs (Hypochondriasis)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Hs',
  'male',
  18,
  100,
  'general_population',
  'Hs',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 32},
    {"raw_score": 2, "t_score": 34},
    {"raw_score": 3, "t_score": 36},
    {"raw_score": 4, "t_score": 38},
    {"raw_score": 5, "t_score": 40},
    {"raw_score": 6, "t_score": 42},
    {"raw_score": 7, "t_score": 44},
    {"raw_score": 8, "t_score": 46},
    {"raw_score": 9, "t_score": 48},
    {"raw_score": 10, "t_score": 50},
    {"raw_score": 11, "t_score": 52},
    {"raw_score": 12, "t_score": 54},
    {"raw_score": 13, "t_score": 56},
    {"raw_score": 14, "t_score": 58},
    {"raw_score": 15, "t_score": 60},
    {"raw_score": 16, "t_score": 62},
    {"raw_score": 17, "t_score": 64},
    {"raw_score": 18, "t_score": 66},
    {"raw_score": 19, "t_score": 68},
    {"raw_score": 20, "t_score": 70},
    {"raw_score": 21, "t_score": 72},
    {"raw_score": 22, "t_score": 74},
    {"raw_score": 23, "t_score": 76},
    {"raw_score": 24, "t_score": 78},
    {"raw_score": 25, "t_score": 80},
    {"raw_score": 26, "t_score": 82},
    {"raw_score": 27, "t_score": 84},
    {"raw_score": 28, "t_score": 86},
    {"raw_score": 29, "t_score": 88},
    {"raw_score": 30, "t_score": 90},
    {"raw_score": 31, "t_score": 92},
    {"raw_score": 32, "t_score": 94}
  ]'::jsonb,
  1
);

-- D (Depression)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - D',
  'male',
  18,
  100,
  'general_population',
  'D',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 38},
    {"raw_score": 6, "t_score": 41},
    {"raw_score": 8, "t_score": 44},
    {"raw_score": 10, "t_score": 47},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 14, "t_score": 53},
    {"raw_score": 16, "t_score": 56},
    {"raw_score": 18, "t_score": 59},
    {"raw_score": 20, "t_score": 62},
    {"raw_score": 22, "t_score": 65},
    {"raw_score": 24, "t_score": 68},
    {"raw_score": 26, "t_score": 71},
    {"raw_score": 28, "t_score": 74},
    {"raw_score": 30, "t_score": 77},
    {"raw_score": 32, "t_score": 80},
    {"raw_score": 34, "t_score": 83},
    {"raw_score": 36, "t_score": 86},
    {"raw_score": 38, "t_score": 89},
    {"raw_score": 40, "t_score": 92},
    {"raw_score": 42, "t_score": 95},
    {"raw_score": 44, "t_score": 98},
    {"raw_score": 46, "t_score": 101},
    {"raw_score": 48, "t_score": 104},
    {"raw_score": 50, "t_score": 107},
    {"raw_score": 52, "t_score": 110},
    {"raw_score": 54, "t_score": 113},
    {"raw_score": 56, "t_score": 116},
    {"raw_score": 57, "t_score": 120}
  ]'::jsonb,
  1
);

-- Hy (Hysteria)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Hy',
  'male',
  18,
  100,
  'general_population',
  'Hy',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 51, "t_score": 115},
    {"raw_score": 54, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pd (Psychopathic Deviate)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Pd',
  'male',
  18,
  100,
  'general_population',
  'Pd',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 50, "t_score": 120}
  ]'::jsonb,
  1
);

-- Mf (Masculinity-Femininity)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Mf',
  'male',
  18,
  100,
  'general_population',
  'Mf',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 51, "t_score": 115},
    {"raw_score": 54, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pa (Paranoia)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Pa',
  'male',
  18,
  100,
  'general_population',
  'Pa',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 40},
    {"raw_score": 6, "t_score": 45},
    {"raw_score": 8, "t_score": 50},
    {"raw_score": 10, "t_score": 55},
    {"raw_score": 12, "t_score": 60},
    {"raw_score": 14, "t_score": 65},
    {"raw_score": 16, "t_score": 70},
    {"raw_score": 18, "t_score": 75},
    {"raw_score": 20, "t_score": 80},
    {"raw_score": 22, "t_score": 85},
    {"raw_score": 24, "t_score": 90},
    {"raw_score": 26, "t_score": 95},
    {"raw_score": 28, "t_score": 100},
    {"raw_score": 30, "t_score": 105},
    {"raw_score": 32, "t_score": 110},
    {"raw_score": 34, "t_score": 115},
    {"raw_score": 36, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pt (Psychasthenia)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Pt',
  'male',
  18,
  100,
  'general_population',
  'Pt',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110}
  ]'::jsonb,
  1
);

-- Sc (Schizophrenia)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Sc',
  'male',
  18,
  100,
  'general_population',
  'Sc',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 4, "t_score": 35},
    {"raw_score": 8, "t_score": 40},
    {"raw_score": 12, "t_score": 45},
    {"raw_score": 16, "t_score": 50},
    {"raw_score": 20, "t_score": 55},
    {"raw_score": 24, "t_score": 60},
    {"raw_score": 28, "t_score": 65},
    {"raw_score": 32, "t_score": 70},
    {"raw_score": 36, "t_score": 75},
    {"raw_score": 40, "t_score": 80},
    {"raw_score": 44, "t_score": 85},
    {"raw_score": 48, "t_score": 90},
    {"raw_score": 52, "t_score": 95},
    {"raw_score": 56, "t_score": 100},
    {"raw_score": 60, "t_score": 105},
    {"raw_score": 64, "t_score": 110},
    {"raw_score": 68, "t_score": 115},
    {"raw_score": 72, "t_score": 120}
  ]'::jsonb,
  1
);

-- Ma (Hypomania)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Ma',
  'male',
  18,
  100,
  'general_population',
  'Ma',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110}
  ]'::jsonb,
  1
);

-- Si (Social Introversion)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Si',
  'male',
  18,
  100,
  'general_population',
  'Si',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 4, "t_score": 35},
    {"raw_score": 8, "t_score": 40},
    {"raw_score": 12, "t_score": 45},
    {"raw_score": 16, "t_score": 50},
    {"raw_score": 20, "t_score": 55},
    {"raw_score": 24, "t_score": 60},
    {"raw_score": 28, "t_score": 65},
    {"raw_score": 32, "t_score": 70},
    {"raw_score": 36, "t_score": 75},
    {"raw_score": 40, "t_score": 80},
    {"raw_score": 44, "t_score": 85},
    {"raw_score": 48, "t_score": 90},
    {"raw_score": 52, "t_score": 95},
    {"raw_score": 56, "t_score": 100},
    {"raw_score": 60, "t_score": 105},
    {"raw_score": 64, "t_score": 110},
    {"raw_score": 69, "t_score": 120}
  ]'::jsonb,
  1
);

-- Validity Scales untuk Male
-- L (Lie)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - L',
  'male',
  18,
  100,
  'general_population',
  'L',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 1, "t_score": 40},
    {"raw_score": 2, "t_score": 45},
    {"raw_score": 3, "t_score": 50},
    {"raw_score": 4, "t_score": 55},
    {"raw_score": 5, "t_score": 60},
    {"raw_score": 6, "t_score": 65},
    {"raw_score": 7, "t_score": 70},
    {"raw_score": 8, "t_score": 75},
    {"raw_score": 9, "t_score": 80},
    {"raw_score": 10, "t_score": 85},
    {"raw_score": 11, "t_score": 90},
    {"raw_score": 12, "t_score": 95},
    {"raw_score": 13, "t_score": 100},
    {"raw_score": 14, "t_score": 105},
    {"raw_score": 15, "t_score": 110}
  ]'::jsonb,
  1
);

-- F (Infrequency)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - F',
  'male',
  18,
  100,
  'general_population',
  'F',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 4, "t_score": 45},
    {"raw_score": 6, "t_score": 50},
    {"raw_score": 8, "t_score": 55},
    {"raw_score": 10, "t_score": 60},
    {"raw_score": 12, "t_score": 65},
    {"raw_score": 14, "t_score": 70},
    {"raw_score": 16, "t_score": 75},
    {"raw_score": 18, "t_score": 80},
    {"raw_score": 20, "t_score": 85},
    {"raw_score": 22, "t_score": 90},
    {"raw_score": 24, "t_score": 95},
    {"raw_score": 26, "t_score": 100},
    {"raw_score": 28, "t_score": 105},
    {"raw_score": 30, "t_score": 110},
    {"raw_score": 32, "t_score": 115},
    {"raw_score": 34, "t_score": 120}
  ]'::jsonb,
  1
);

-- K (Correction)
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - K',
  'male',
  18,
  100,
  'general_population',
  'K',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 40},
    {"raw_score": 6, "t_score": 45},
    {"raw_score": 8, "t_score": 50},
    {"raw_score": 10, "t_score": 55},
    {"raw_score": 12, "t_score": 60},
    {"raw_score": 14, "t_score": 65},
    {"raw_score": 16, "t_score": 70},
    {"raw_score": 18, "t_score": 75},
    {"raw_score": 20, "t_score": 80},
    {"raw_score": 22, "t_score": 85},
    {"raw_score": 24, "t_score": 90},
    {"raw_score": 26, "t_score": 95},
    {"raw_score": 28, "t_score": 100},
    {"raw_score": 30, "t_score": 105}
  ]'::jsonb,
  1
);

-- ============================================
-- Norm tables untuk Female - Clinical Scales
-- ============================================

-- Hs (Hypochondriasis) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Hs',
  'female',
  18,
  100,
  'general_population',
  'Hs',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 32},
    {"raw_score": 2, "t_score": 34},
    {"raw_score": 3, "t_score": 36},
    {"raw_score": 4, "t_score": 38},
    {"raw_score": 5, "t_score": 40},
    {"raw_score": 6, "t_score": 42},
    {"raw_score": 7, "t_score": 44},
    {"raw_score": 8, "t_score": 46},
    {"raw_score": 9, "t_score": 48},
    {"raw_score": 10, "t_score": 50},
    {"raw_score": 11, "t_score": 52},
    {"raw_score": 12, "t_score": 54},
    {"raw_score": 13, "t_score": 56},
    {"raw_score": 14, "t_score": 58},
    {"raw_score": 15, "t_score": 60},
    {"raw_score": 16, "t_score": 62},
    {"raw_score": 17, "t_score": 64},
    {"raw_score": 18, "t_score": 66},
    {"raw_score": 19, "t_score": 68},
    {"raw_score": 20, "t_score": 70},
    {"raw_score": 21, "t_score": 72},
    {"raw_score": 22, "t_score": 74},
    {"raw_score": 23, "t_score": 76},
    {"raw_score": 24, "t_score": 78},
    {"raw_score": 25, "t_score": 80},
    {"raw_score": 26, "t_score": 82},
    {"raw_score": 27, "t_score": 84},
    {"raw_score": 28, "t_score": 86},
    {"raw_score": 29, "t_score": 88},
    {"raw_score": 30, "t_score": 90},
    {"raw_score": 31, "t_score": 92},
    {"raw_score": 32, "t_score": 94}
  ]'::jsonb,
  1
);

-- D (Depression) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - D',
  'female',
  18,
  100,
  'general_population',
  'D',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 38},
    {"raw_score": 6, "t_score": 41},
    {"raw_score": 8, "t_score": 44},
    {"raw_score": 10, "t_score": 47},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 14, "t_score": 53},
    {"raw_score": 16, "t_score": 56},
    {"raw_score": 18, "t_score": 59},
    {"raw_score": 20, "t_score": 62},
    {"raw_score": 22, "t_score": 65},
    {"raw_score": 24, "t_score": 68},
    {"raw_score": 26, "t_score": 71},
    {"raw_score": 28, "t_score": 74},
    {"raw_score": 30, "t_score": 77},
    {"raw_score": 32, "t_score": 80},
    {"raw_score": 34, "t_score": 83},
    {"raw_score": 36, "t_score": 86},
    {"raw_score": 38, "t_score": 89},
    {"raw_score": 40, "t_score": 92},
    {"raw_score": 42, "t_score": 95},
    {"raw_score": 44, "t_score": 98},
    {"raw_score": 46, "t_score": 101},
    {"raw_score": 48, "t_score": 104},
    {"raw_score": 50, "t_score": 107},
    {"raw_score": 52, "t_score": 110},
    {"raw_score": 54, "t_score": 113},
    {"raw_score": 56, "t_score": 116},
    {"raw_score": 57, "t_score": 120}
  ]'::jsonb,
  1
);

-- Hy (Hysteria) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Hy',
  'female',
  18,
  100,
  'general_population',
  'Hy',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 51, "t_score": 115},
    {"raw_score": 54, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pd (Psychopathic Deviate) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Pd',
  'female',
  18,
  100,
  'general_population',
  'Pd',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 50, "t_score": 120}
  ]'::jsonb,
  1
);

-- Mf (Masculinity-Femininity) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Mf',
  'female',
  18,
  100,
  'general_population',
  'Mf',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110},
    {"raw_score": 51, "t_score": 115},
    {"raw_score": 54, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pa (Paranoia) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Pa',
  'female',
  18,
  100,
  'general_population',
  'Pa',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 40},
    {"raw_score": 6, "t_score": 45},
    {"raw_score": 8, "t_score": 50},
    {"raw_score": 10, "t_score": 55},
    {"raw_score": 12, "t_score": 60},
    {"raw_score": 14, "t_score": 65},
    {"raw_score": 16, "t_score": 70},
    {"raw_score": 18, "t_score": 75},
    {"raw_score": 20, "t_score": 80},
    {"raw_score": 22, "t_score": 85},
    {"raw_score": 24, "t_score": 90},
    {"raw_score": 26, "t_score": 95},
    {"raw_score": 28, "t_score": 100},
    {"raw_score": 30, "t_score": 105},
    {"raw_score": 32, "t_score": 110},
    {"raw_score": 34, "t_score": 115},
    {"raw_score": 36, "t_score": 120}
  ]'::jsonb,
  1
);

-- Pt (Psychasthenia) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Pt',
  'female',
  18,
  100,
  'general_population',
  'Pt',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110}
  ]'::jsonb,
  1
);

-- Sc (Schizophrenia) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Sc',
  'female',
  18,
  100,
  'general_population',
  'Sc',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 4, "t_score": 35},
    {"raw_score": 8, "t_score": 40},
    {"raw_score": 12, "t_score": 45},
    {"raw_score": 16, "t_score": 50},
    {"raw_score": 20, "t_score": 55},
    {"raw_score": 24, "t_score": 60},
    {"raw_score": 28, "t_score": 65},
    {"raw_score": 32, "t_score": 70},
    {"raw_score": 36, "t_score": 75},
    {"raw_score": 40, "t_score": 80},
    {"raw_score": 44, "t_score": 85},
    {"raw_score": 48, "t_score": 90},
    {"raw_score": 52, "t_score": 95},
    {"raw_score": 56, "t_score": 100},
    {"raw_score": 60, "t_score": 105},
    {"raw_score": 64, "t_score": 110},
    {"raw_score": 68, "t_score": 115},
    {"raw_score": 72, "t_score": 120}
  ]'::jsonb,
  1
);

-- Ma (Hypomania) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Ma',
  'female',
  18,
  100,
  'general_population',
  'Ma',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 3, "t_score": 35},
    {"raw_score": 6, "t_score": 40},
    {"raw_score": 9, "t_score": 45},
    {"raw_score": 12, "t_score": 50},
    {"raw_score": 15, "t_score": 55},
    {"raw_score": 18, "t_score": 60},
    {"raw_score": 21, "t_score": 65},
    {"raw_score": 24, "t_score": 70},
    {"raw_score": 27, "t_score": 75},
    {"raw_score": 30, "t_score": 80},
    {"raw_score": 33, "t_score": 85},
    {"raw_score": 36, "t_score": 90},
    {"raw_score": 39, "t_score": 95},
    {"raw_score": 42, "t_score": 100},
    {"raw_score": 45, "t_score": 105},
    {"raw_score": 48, "t_score": 110}
  ]'::jsonb,
  1
);

-- Si (Social Introversion) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Si',
  'female',
  18,
  100,
  'general_population',
  'Si',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 4, "t_score": 35},
    {"raw_score": 8, "t_score": 40},
    {"raw_score": 12, "t_score": 45},
    {"raw_score": 16, "t_score": 50},
    {"raw_score": 20, "t_score": 55},
    {"raw_score": 24, "t_score": 60},
    {"raw_score": 28, "t_score": 65},
    {"raw_score": 32, "t_score": 70},
    {"raw_score": 36, "t_score": 75},
    {"raw_score": 40, "t_score": 80},
    {"raw_score": 44, "t_score": 85},
    {"raw_score": 48, "t_score": 90},
    {"raw_score": 52, "t_score": 95},
    {"raw_score": 56, "t_score": 100},
    {"raw_score": 60, "t_score": 105},
    {"raw_score": 64, "t_score": 110},
    {"raw_score": 69, "t_score": 120}
  ]'::jsonb,
  1
);

-- Validity Scales untuk Female
-- L (Lie) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - L',
  'female',
  18,
  100,
  'general_population',
  'L',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 1, "t_score": 40},
    {"raw_score": 2, "t_score": 45},
    {"raw_score": 3, "t_score": 50},
    {"raw_score": 4, "t_score": 55},
    {"raw_score": 5, "t_score": 60},
    {"raw_score": 6, "t_score": 65},
    {"raw_score": 7, "t_score": 70},
    {"raw_score": 8, "t_score": 75},
    {"raw_score": 9, "t_score": 80},
    {"raw_score": 10, "t_score": 85},
    {"raw_score": 11, "t_score": 90},
    {"raw_score": 12, "t_score": 95},
    {"raw_score": 13, "t_score": 100},
    {"raw_score": 14, "t_score": 105},
    {"raw_score": 15, "t_score": 110}
  ]'::jsonb,
  1
);

-- F (Infrequency) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - F',
  'female',
  18,
  100,
  'general_population',
  'F',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 4, "t_score": 45},
    {"raw_score": 6, "t_score": 50},
    {"raw_score": 8, "t_score": 55},
    {"raw_score": 10, "t_score": 60},
    {"raw_score": 12, "t_score": 65},
    {"raw_score": 14, "t_score": 70},
    {"raw_score": 16, "t_score": 75},
    {"raw_score": 18, "t_score": 80},
    {"raw_score": 20, "t_score": 85},
    {"raw_score": 22, "t_score": 90},
    {"raw_score": 24, "t_score": 95},
    {"raw_score": 26, "t_score": 100},
    {"raw_score": 28, "t_score": 105},
    {"raw_score": 30, "t_score": 110},
    {"raw_score": 32, "t_score": 115},
    {"raw_score": 34, "t_score": 120}
  ]'::jsonb,
  1
);

-- K (Correction) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - K',
  'female',
  18,
  100,
  'general_population',
  'K',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 35},
    {"raw_score": 4, "t_score": 40},
    {"raw_score": 6, "t_score": 45},
    {"raw_score": 8, "t_score": 50},
    {"raw_score": 10, "t_score": 55},
    {"raw_score": 12, "t_score": 60},
    {"raw_score": 14, "t_score": 65},
    {"raw_score": 16, "t_score": 70},
    {"raw_score": 18, "t_score": 75},
    {"raw_score": 20, "t_score": 80},
    {"raw_score": 22, "t_score": 85},
    {"raw_score": 24, "t_score": 90},
    {"raw_score": 26, "t_score": 95},
    {"raw_score": 28, "t_score": 100},
    {"raw_score": 30, "t_score": 105}
  ]'::jsonb,
  1
);
