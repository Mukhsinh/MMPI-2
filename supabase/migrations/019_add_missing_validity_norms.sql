-- Migration: Add Missing Validity Scale Norms
-- Description: Menambahkan norm tables untuk VRIN, TRIN, Fb, Fp, dan S
-- Created: 2026-01-28

-- ============================================
-- VRIN (Variable Response Inconsistency) - Male
-- ============================================
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - VRIN',
  'male',
  18,
  100,
  'general_population',
  'VRIN',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 3, "t_score": 45},
    {"raw_score": 4, "t_score": 50},
    {"raw_score": 5, "t_score": 55},
    {"raw_score": 6, "t_score": 60},
    {"raw_score": 7, "t_score": 65},
    {"raw_score": 8, "t_score": 70},
    {"raw_score": 9, "t_score": 75},
    {"raw_score": 10, "t_score": 80},
    {"raw_score": 11, "t_score": 85},
    {"raw_score": 12, "t_score": 90},
    {"raw_score": 13, "t_score": 95},
    {"raw_score": 14, "t_score": 100},
    {"raw_score": 15, "t_score": 105},
    {"raw_score": 16, "t_score": 110},
    {"raw_score": 17, "t_score": 115},
    {"raw_score": 18, "t_score": 120}
  ]'::jsonb,
  1
);

-- VRIN - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - VRIN',
  'female',
  18,
  100,
  'general_population',
  'VRIN',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 3, "t_score": 45},
    {"raw_score": 4, "t_score": 50},
    {"raw_score": 5, "t_score": 55},
    {"raw_score": 6, "t_score": 60},
    {"raw_score": 7, "t_score": 65},
    {"raw_score": 8, "t_score": 70},
    {"raw_score": 9, "t_score": 75},
    {"raw_score": 10, "t_score": 80},
    {"raw_score": 11, "t_score": 85},
    {"raw_score": 12, "t_score": 90},
    {"raw_score": 13, "t_score": 95},
    {"raw_score": 14, "t_score": 100},
    {"raw_score": 15, "t_score": 105},
    {"raw_score": 16, "t_score": 110},
    {"raw_score": 17, "t_score": 115},
    {"raw_score": 18, "t_score": 120}
  ]'::jsonb,
  1
);

-- ============================================
-- TRIN (True Response Inconsistency) - Male
-- ============================================
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - TRIN',
  'male',
  18,
  100,
  'general_population',
  'TRIN',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 3, "t_score": 45},
    {"raw_score": 4, "t_score": 50},
    {"raw_score": 5, "t_score": 55},
    {"raw_score": 6, "t_score": 60},
    {"raw_score": 7, "t_score": 65},
    {"raw_score": 8, "t_score": 70},
    {"raw_score": 9, "t_score": 75},
    {"raw_score": 10, "t_score": 80},
    {"raw_score": 11, "t_score": 85},
    {"raw_score": 12, "t_score": 90},
    {"raw_score": 13, "t_score": 95},
    {"raw_score": 14, "t_score": 100},
    {"raw_score": 15, "t_score": 105},
    {"raw_score": 16, "t_score": 110},
    {"raw_score": 17, "t_score": 115},
    {"raw_score": 18, "t_score": 120}
  ]'::jsonb,
  1
);

-- TRIN - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - TRIN',
  'female',
  18,
  100,
  'general_population',
  'TRIN',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 1, "t_score": 35},
    {"raw_score": 2, "t_score": 40},
    {"raw_score": 3, "t_score": 45},
    {"raw_score": 4, "t_score": 50},
    {"raw_score": 5, "t_score": 55},
    {"raw_score": 6, "t_score": 60},
    {"raw_score": 7, "t_score": 65},
    {"raw_score": 8, "t_score": 70},
    {"raw_score": 9, "t_score": 75},
    {"raw_score": 10, "t_score": 80},
    {"raw_score": 11, "t_score": 85},
    {"raw_score": 12, "t_score": 90},
    {"raw_score": 13, "t_score": 95},
    {"raw_score": 14, "t_score": 100},
    {"raw_score": 15, "t_score": 105},
    {"raw_score": 16, "t_score": 110},
    {"raw_score": 17, "t_score": 115},
    {"raw_score": 18, "t_score": 120}
  ]'::jsonb,
  1
);

-- ============================================
-- Fb (Back F) - Male
-- ============================================
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Fb',
  'male',
  18,
  100,
  'general_population',
  'Fb',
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

-- Fb - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Fb',
  'female',
  18,
  100,
  'general_population',
  'Fb',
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

-- ============================================
-- Fp (Infrequency Psychopathology) - Male
-- ============================================
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - Fp',
  'male',
  18,
  100,
  'general_population',
  'Fp',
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
    {"raw_score": 15, "t_score": 110},
    {"raw_score": 16, "t_score": 115},
    {"raw_score": 17, "t_score": 120}
  ]'::jsonb,
  1
);

-- Fp - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - Fp',
  'female',
  18,
  100,
  'general_population',
  'Fp',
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
    {"raw_score": 15, "t_score": 110},
    {"raw_score": 16, "t_score": 115},
    {"raw_score": 17, "t_score": 120}
  ]'::jsonb,
  1
);

-- ============================================
-- S (Superlative Self-Presentation) - Male
-- ============================================
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Male Norms - S',
  'male',
  18,
  100,
  'general_population',
  'S',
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

-- S - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'MMPI-2 Female Norms - S',
  'female',
  18,
  100,
  'general_population',
  'S',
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
