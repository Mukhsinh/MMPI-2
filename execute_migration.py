"""
Script untuk execute migration SQL ke Supabase menggunakan execute_sql
"""

import json
import os
from dotenv import load_dotenv

load_dotenv()

# Baca mapping
with open('question_mappings.json', 'r', encoding='utf-8') as f:
    mapping_data = json.load(f)

print('=' * 80)
print('GENERATE SQL STATEMENTS')
print('=' * 80)
print()

# Generate INSERT statements untuk pertanyaan 201-567
batches = []
batch_size = 100

for start in range(201, 568, batch_size):
    end = min(start + batch_size - 1, 567)
    
    values = []
    for i in range(start, end + 1):
        mapping = mapping_data.get(str(i))
        
        if mapping and mapping.get('scales') and len(mapping['scales']) > 0:
            scales = ', '.join([f"'{s}'" for s in mapping['scales']])
            keyed_dir = 'true' if mapping['keyed_direction'] else 'false'
            text = f"Pertanyaan MMPI-2 nomor {i}"
            
            values.append(f"({i}, '{text}', {keyed_dir}, ARRAY[{scales}])")
        else:
            values.append(f"({i}, 'Pertanyaan MMPI-2 nomor {i} (placeholder)', true, ARRAY['F'])")
    
    sql = f"""-- Batch {start}-{end}
INSERT INTO questions (number, text, keyed_direction, scales) VALUES
{',\n'.join(values)};

SELECT 'Batch {start}-{end} selesai' as status;
"""
    
    batches.append(sql)
    print(f"Generated batch {start}-{end}")

# Simpan ke file
output_file = 'migration_batches.sql'
with open(output_file, 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(batches))

print()
print(f"SQL statements disimpan ke: {output_file}")
print(f"Total batches: {len(batches)}")
print()
print("Silakan execute file ini menggunakan mcp_supabase_execute_sql")
print('=' * 80)
