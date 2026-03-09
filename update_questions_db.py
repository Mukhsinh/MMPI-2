"""
Script untuk update questions di database Supabase
"""

import json
import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

url = os.getenv("VITE_SUPABASE_URL")
key = os.getenv("VITE_SUPABASE_ANON_KEY")

supabase: Client = create_client(url, key)

print('=' * 80)
print('UPDATE QUESTIONS DI DATABASE')
print('=' * 80)
print()

# Baca mapping
with open('question_mappings.json', 'r', encoding='utf-8') as f:
    mapping_data = json.load(f)

print(f"Total pertanyaan dalam mapping: {len(mapping_data)}")
print()

# Hapus semua pertanyaan lama
print('Menghapus pertanyaan lama...')
try:
    supabase.table('questions').delete().neq('number', 0).execute()
    print('Pertanyaan lama berhasil dihapus')
except Exception as e:
    print(f"Error menghapus: {e}")
print()

# Insert pertanyaan baru dalam batch
print('Memasukkan pertanyaan baru...')
batch_size = 100
total_questions = 567

for start in range(1, total_questions + 1, batch_size):
    end = min(start + batch_size - 1, total_questions)
    batch = []

    for i in range(start, end + 1):
        mapping = mapping_data.get(str(i))

        if mapping and mapping.get('scales') and len(mapping['scales']) > 0:
            batch.append({
                'number': i,
                'text': f"Pertanyaan MMPI-2 nomor {i}",
                'keyed_direction': mapping['keyed_direction'],
                'scales': mapping['scales']
            })
        else:
            batch.append({
                'number': i,
                'text': f"Pertanyaan MMPI-2 nomor {i} (placeholder)",
                'keyed_direction': True,
                'scales': ['F']
            })

    try:
        supabase.table('questions').insert(batch).execute()
        print(f"Batch {start}-{end} berhasil dimasukkan")
    except Exception as e:
        print(f"Error memasukkan batch {start}-{end}: {e}")
        break

print()
print('=' * 80)
print('SELESAI')
print('=' * 80)
