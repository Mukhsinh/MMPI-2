-- Migration: Menambahkan tabel norma female untuk validity scales yang hilang
-- VRIN, TRIN, Fb, Fp, S

-- VRIN (Variable Response Inconsistency) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'VRIN Female 18-100',
  'female',
  18,
  100,
  'general',
  'VRIN',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 1, "t_score": 38},
    {"raw_score": 2, "t_score": 41},
    {"raw_score": 3, "t_score": 44},
    {"raw_score": 4, "t_score": 47},
    {"raw_score": 5, "t_score": 50},
    {"raw_score": 6, "t_score": 53},
    {"raw_score": 7, "t_score": 56},
    {"raw_score": 8, "t_score": 59},
    {"raw_score": 9, "t_score": 62},
    {"raw_score": 10, "t_score": 65},
    {"raw_score": 11, "t_score": 68},
    {"raw_score": 12, "t_score": 71},
    {"raw_score": 13, "t_score": 74},
    {"raw_score": 14, "t_score": 77},
    {"raw_score": 15, "t_score": 80},
    {"raw_score": 16, "t_score": 85},
    {"raw_score": 17, "t_score": 90},
    {"raw_score": 18, "t_score": 95}
  ]'::jsonb,
  1
);

-- TRIN (True Response Inconsistency) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'TRIN Female 18-100',
  'female',
  18,
  100,
  'general',
  'TRIN',
  '[
    {"raw_score": 0, "t_score": 35},
    {"raw_score": 1, "t_score": 38},
    {"raw_score": 2, "t_score": 41},
    {"raw_score": 3, "t_score": 44},
    {"raw_score": 4, "t_score": 47},
    {"raw_score": 5, "t_score": 50},
    {"raw_score": 6, "t_score": 53},
    {"raw_score": 7, "t_score": 56},
    {"raw_score": 8, "t_score": 59},
    {"raw_score": 9, "t_score": 62},
    {"raw_score": 10, "t_score": 65},
    {"raw_score": 11, "t_score": 68},
    {"raw_score": 12, "t_score": 71},
    {"raw_score": 13, "t_score": 75},
    {"raw_score": 14, "t_score": 80},
    {"raw_score": 15, "t_score": 85},
    {"raw_score": 16, "t_score": 90},
    {"raw_score": 17, "t_score": 95},
    {"raw_score": 18, "t_score": 100}
  ]'::jsonb,
  1
);

-- Fb (Back F - Infrequency Back) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'Fb Female 18-100',
  'female',
  18,
  100,
  'general',
  'Fb',
  '[
    {"raw_score": 0, "t_score": 40},
    {"raw_score": 1, "t_score": 45},
    {"raw_score": 2, "t_score": 50},
    {"raw_score": 3, "t_score": 55},
    {"raw_score": 4, "t_score": 60},
    {"raw_score": 5, "t_score": 65},
    {"raw_score": 6, "t_score": 70},
    {"raw_score": 7, "t_score": 75},
    {"raw_score": 8, "t_score": 80},
    {"raw_score": 9, "t_score": 85},
    {"raw_score": 10, "t_score": 90},
    {"raw_score": 11, "t_score": 95},
    {"raw_score": 12, "t_score": 100},
    {"raw_score": 13, "t_score": 105},
    {"raw_score": 14, "t_score": 108},
    {"raw_score": 15, "t_score": 110},
    {"raw_score": 16, "t_score": 112},
    {"raw_score": 17, "t_score": 114},
    {"raw_score": 18, "t_score": 116},
    {"raw_score": 19, "t_score": 118},
    {"raw_score": 20, "t_score": 120}
  ]'::jsonb,
  1
);

-- Fp (Infrequency Psychopathology) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'Fp Female 18-100',
  'female',
  18,
  100,
  'general',
  'Fp',
  '[
    {"raw_score": 0, "t_score": 40},
    {"raw_score": 1, "t_score": 45},
    {"raw_score": 2, "t_score": 50},
    {"raw_score": 3, "t_score": 55},
    {"raw_score": 4, "t_score": 60},
    {"raw_score": 5, "t_score": 65},
    {"raw_score": 6, "t_score": 70},
    {"raw_score": 7, "t_score": 75},
    {"raw_score": 8, "t_score": 80},
    {"raw_score": 9, "t_score": 85},
    {"raw_score": 10, "t_score": 90},
    {"raw_score": 11, "t_score": 95},
    {"raw_score": 12, "t_score": 100},
    {"raw_score": 13, "t_score": 105},
    {"raw_score": 14, "t_score": 108},
    {"raw_score": 15, "t_score": 110},
    {"raw_score": 16, "t_score": 112},
    {"raw_score": 17, "t_score": 114},
    {"raw_score": 18, "t_score": 116},
    {"raw_score": 19, "t_score": 118},
    {"raw_score": 20, "t_score": 120}
  ]'::jsonb,
  1
);

-- S (Superlative Self-Presentation) - Female
INSERT INTO norm_tables (name, gender, age_min, age_max, population_type, scale_name, conversion_data, version)
VALUES (
  'S Female 18-100',
  'female',
  18,
  100,
  'general',
  'S',
  '[
    {"raw_score": 0, "t_score": 30},
    {"raw_score": 2, "t_score": 32},
    {"raw_score": 4, "t_score": 34},
    {"raw_score": 6, "t_score": 36},
    {"raw_score": 8, "t_score": 38},
    {"raw_score": 10, "t_score": 40},
    {"raw_score": 12, "t_score": 42},
    {"raw_score": 14, "t_score": 44},
    {"raw_score": 16, "t_score": 46},
    {"raw_score": 18, "t_score": 48},
    {"raw_score": 20, "t_score": 50},
    {"raw_score": 22, "t_score": 52},
    {"raw_score": 24, "t_score": 54},
    {"raw_score": 26, "t_score": 56},
    {"raw_score": 28, "t_score": 58},
    {"raw_score": 30, "t_score": 60},
    {"raw_score": 32, "t_score": 62},
    {"raw_score": 34, "t_score": 64},
    {"raw_score": 36, "t_score": 66},
    {"raw_score": 38, "t_score": 68},
    {"raw_score": 40, "t_score": 70}
  ]'::jsonb,
  1
);
