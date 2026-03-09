"""
Script untuk mengekstrak mapping pertanyaan ke skala dari Excel MMPI-2
Berdasarkan analisis formula IF di sheet Jawaban
"""

import pandas as pd
import numpy as np
from openpyxl import load_workbook
import json
import re

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("EKSTRAKSI MAPPING PERTANYAAN KE SKALA MMPI-2")
print("=" * 80)
print()

# Load workbook dengan openpyxl
wb = load_workbook(excel_file, data_only=False)
ws = wb['Jawaban']

print("Membuat mapping cell ke nomor pertanyaan...")
print()

# Struktur data:
# Kolom C-D: pertanyaan 1-60 (baris 8-67)
# Kolom E-F: pertanyaan 61-120 (baris 8-67)
# Kolom G-H: pertanyaan 121-180 (baris 8-67)
# dst.

column_mapping = [
    ('D', 1, 60),    # Kolom D, pertanyaan 1-60
    ('F', 61, 120),  # Kolom F, pertanyaan 61-120
    ('H', 121, 180), # Kolom H, pertanyaan 121-180
    ('J', 181, 240), # Kolom J, pertanyaan 181-240
    ('L', 241, 300), # Kolom L, pertanyaan 241-300
    ('N', 301, 360), # Kolom N, pertanyaan 301-360
    ('P', 361, 420), # Kolom P, pertanyaan 361-420
    ('R', 421, 480), # Kolom R, pertanyaan 421-480
    ('T', 481, 540), # Kolom T, pertanyaan 481-540
    ('V', 541, 567), # Kolom V, pertanyaan 541-567
]

# Buat mapping dari cell (contoh: D8) ke nomor pertanyaan
cell_to_question = {}
for col, start_q, end_q in column_mapping:
    start_row = 8
    for i in range(start_q, end_q + 1):
        row = start_row + (i - start_q)
        cell_addr = f"{col}{row}"
        cell_to_question[cell_addr] = i

print(f"Total mapping: {len(cell_to_question)} cell")
print()

# Definisi skala dan baris formula mereka (berdasarkan analisis sebelumnya)
scale_rows = {
    'L': [73],
    'F': [74, 75, 76, 77],
    'K': [78, 79],
    'Hs': [81, 82],
    'D': [83, 84, 85, 86],
    'Hy': [87, 88, 89, 90],
    'Pd': [91, 92, 93],
    'Mf': [94, 95, 96, 97],
}

# Cari baris untuk skala lainnya
print("Mencari baris formula untuk skala Pa, Pt, Sc, Ma, Si...")
for row_idx in range(100, 150):
    cell = ws.cell(row_idx, 3)  # Kolom C
    if cell.value:
        cell_str = str(cell.value).strip()
        if cell_str in ['Pa', 'Pt', 'Sc', 'Ma', 'Si', 'VRIN', 'TRIN', 'Fb', 'Fp', 'S']:
            print(f"  Skala {cell_str} ditemukan di baris {row_idx}")
            # Cari baris formula (biasanya 0-3 baris setelah nama skala)
            formula_rows = []
            for offset in range(0, 4):
                check_row = row_idx + offset
                # Cek apakah ada formula di baris ini
                has_formula = False
                for col_idx in range(4, 25):  # Kolom D sampai Y
                    check_cell = ws.cell(check_row, col_idx)
                    if check_cell.value and isinstance(check_cell.value, str) and 'IF(' in check_cell.value:
                        has_formula = True
                        break
                if has_formula:
                    formula_rows.append(check_row)
            
            if formula_rows:
                scale_rows[cell_str] = formula_rows
                print(f"    Formula di baris: {formula_rows}")

print()
print("=" * 80)
print("EKSTRAKSI FORMULA")
print("=" * 80)
print()

# Inisialisasi mapping pertanyaan
question_mappings = {}
for i in range(1, 568):
    question_mappings[i] = {
        'number': i,
        'scales': [],
        'keyed_direction': True  # default
    }

# Fungsi untuk mengekstrak cell reference dari formula
def extract_cell_from_formula(formula):
    # Formula format: =IF(D9=1,0,IF(D9=2,1,0))
    match = re.search(r'IF\(([A-Z]+\d+)=', formula)
    if match:
        return match.group(1)
    return None

# Fungsi untuk menentukan keyed direction
def get_keyed_direction(formula):
    # =IF(D9=1,0,IF(D9=2,1,0)) -> keyed_direction = False (Salah berkontribusi)
    # =IF(D9=1,1,IF(D9=2,0,0)) -> keyed_direction = True (Benar berkontribusi)
    match = re.search(r'IF\([A-Z]+\d+=1,(\d+),IF\([A-Z]+\d+=2,(\d+)', formula)
    if match:
        true_value = int(match.group(1))
        false_value = int(match.group(2))
        return true_value > false_value
    return True

# Proses setiap skala
for scale_name, rows in scale_rows.items():
    print(f"Memproses skala {scale_name}...")
    question_count = 0
    
    for row in rows:
        # Scan kolom D sampai Z untuk formula
        for col_idx in range(4, 27):  # D=4, Z=26
            cell = ws.cell(row, col_idx)
            
            if cell.value and isinstance(cell.value, str) and 'IF(' in cell.value:
                formula = cell.value
                
                # Ekstrak cell reference
                ref_cell = extract_cell_from_formula(formula)
                if ref_cell and ref_cell in cell_to_question:
                    question_num = cell_to_question[ref_cell]
                    keyed_dir = get_keyed_direction(formula)
                    
                    # Tambahkan skala ke pertanyaan
                    if scale_name not in question_mappings[question_num]['scales']:
                        question_mappings[question_num]['scales'].append(scale_name)
                        question_count += 1
                    
                    # Set keyed direction (gunakan yang pertama ditemukan)
                    if len(question_mappings[question_num]['scales']) == 1:
                        question_mappings[question_num]['keyed_direction'] = keyed_dir
    
    print(f"  Ditemukan {question_count} pertanyaan untuk skala {scale_name}")

print()
print("=" * 80)
print("HASIL EKSTRAKSI")
print("=" * 80)
print()

# Hitung statistik
stats = {}
questions_with_scales = 0
for mapping in question_mappings.values():
    num_scales = len(mapping['scales'])
    if num_scales > 0:
        questions_with_scales += 1
        stats[num_scales] = stats.get(num_scales, 0) + 1

print(f"Total pertanyaan dengan mapping: {questions_with_scales} dari 567")
print()
print("Distribusi pertanyaan berdasarkan jumlah skala:")
for num_scales in sorted(stats.keys()):
    count = stats[num_scales]
    print(f"  {num_scales} skala: {count} pertanyaan")

print()
print("Contoh mapping (20 pertanyaan pertama):")
for i in range(1, 21):
    mapping = question_mappings[i]
    scales_str = ', '.join(mapping['scales']) if mapping['scales'] else 'TIDAK ADA'
    keyed_str = 'Benar' if mapping['keyed_direction'] else 'Salah'
    print(f"  Q{i:3d}: {scales_str:30s} (keyed: {keyed_str})")

print()
print("Statistik per skala:")
for scale_name in sorted(scale_rows.keys()):
    count = sum(1 for m in question_mappings.values() if scale_name in m['scales'])
    print(f"  {scale_name:5s}: {count:3d} pertanyaan")

print()
print("=" * 80)
print("MENYIMPAN HASIL")
print("=" * 80)
print()

# Simpan hasil ke JSON
output_file = 'question_mappings.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(question_mappings, f, indent=2, ensure_ascii=False)

print(f"Hasil disimpan ke: {output_file}")
print()
print("=" * 80)
print("SELESAI")
print("=" * 80)
