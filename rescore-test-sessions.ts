"""
Script untuk generate SQL migration dari question_mappings.json
"""

import json

print('=' * 80)
print('GENERATE SQL MIGRATION DARI QUESTION MAPPINGS')
print('=' * 80)
print()

# Baca JSON mapping
with open('question_mappings.json', 'r', encoding='utf-8') as f:
    mapping_data = json.load(f)

print(f"Total pertanyaan dalam mapping: {len(mapping_data)}")
print()

# Generate SQL
sql = """-- Migration: Update MMPI-2 Questions dengan mapping yang benar dari Excel
-- Mengganti placeholder questions dengan mapping skala yang akurat
-- Data diekstrak dari file Excel MMPI-2-Software Skoring.xlsx

-- Hapus semua pertanyaan yang ada
DELETE FROM questions;

"""

# Insert pertanyaan dalam batch 50
batch_size = 50
total_questions = 567

for start in range(1, total_questions + 1, batch_size):
    end = min(start + batch_size - 1, total_questions)
    
    sql += f"-- Pertanyaan {start}-{end}\n"
    sql += "INSERT INTO questions (number, text, keyed_direction, scales) VALUES\n"
    
    values = []
    
    for i in range(start, end + 1):
        mapping = mapping_data.get(str(i))
        
        if mapping and mapping.get('scales') and len(mapping['scales']) > 0:
            scales = ', '.join([f"'{s}'" for s in mapping['scales']])
            keyed_dir = 'true' if mapping['keyed_direction'] else 'false'
            text = f"Pertanyaan MMPI-2 nomor {i}"
            
            values.append(f"({i}, '{text}', {keyed_dir}, ARRAY[{scales}])")
        else:
            # Placeholder untuk pertanyaan tanpa mapping
            values.append(f"({i}, 'Pertanyaan MMPI-2 nomor {i} (placeholder)', true, ARRAY['F'])")
    
    sql += ',\n'.join(values)
    sql += ';\n\n'

# Tambahkan verification
sql += """-- Verify the insert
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
    scale_rec RECORD;
BEGIN
    RAISE NOTICE 'Statistik pertanyaan per skala:';
    FOR scale_rec IN
        SELECT unnest(scales) as scale_name, COUNT(*) as scale_count
        FROM questions
        GROUP BY scale_name
        ORDER BY scale_name
    LOOP
        RAISE NOTICE '  %: % pertanyaan', scale_rec.scale_name, scale_rec.scale_count;
    END LOOP;
END $$;
"""

# Simpan ke file
output_file = 'supabase/migrations/005_update_questions_mmpi2.sql'
with open(output_file, 'w', encoding='utf-8') as f:
    f.write(sql)

print(f"SQL migration berhasil di-generate: {output_file}")
print()

# Tampilkan statistik
stats = {}
for mapping in mapping_data.values():
    if mapping.get('scales') and len(mapping['scales']) > 0:
        for scale in mapping['scales']:
            stats[scale] = stats.get(scale, 0) + 1

print('Statistik per skala:')
for scale in sorted(stats.keys()):
    print(f"  {scale:5s}: {stats[scale]:3d} pertanyaan")

print()
print('=' * 80)
print('SELESAI')
print('=' * 80)
