"""
Generate SQL untuk batch terakhir 351-567
"""

import json

with open('question_mappings.json', 'r', encoding='utf-8') as f:
    mapping_data = json.load(f)

values = []
for i in range(351, 568):
    mapping = mapping_data.get(str(i))
    
    if mapping and mapping.get('scales') and len(mapping['scales']) > 0:
        scales = ', '.join([f"'{s}'" for s in mapping['scales']])
        keyed_dir = 'true' if mapping['keyed_direction'] else 'false'
        text = f"Pertanyaan MMPI-2 nomor {i}"
        
        values.append(f"({i}, '{text}', {keyed_dir}, ARRAY[{scales}])")
    else:
        values.append(f"({i}, 'Pertanyaan MMPI-2 nomor {i} (placeholder)', true, ARRAY['F'])")

sql = f"""-- Batch final 351-567
INSERT INTO questions (number, text, keyed_direction, scales) VALUES
{',\n'.join(values)};

SELECT COUNT(*) as total_questions FROM questions;"""

with open('final_batch.sql', 'w', encoding='utf-8') as f:
    f.write(sql)

print("SQL untuk batch 351-567 sudah di-generate ke final_batch.sql")
print(f"Total pertanyaan: {len(values)}")
