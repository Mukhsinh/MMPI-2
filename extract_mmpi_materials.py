"""
Script untuk mencari dan mengekstrak semua skala termasuk validity scales
"""

from openpyxl import load_workbook
import json
import re

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("MENCARI SEMUA SKALA VALIDITY")
print("=" * 80)
print()

wb = load_workbook(excel_file, data_only=False)
ws = wb['Jawaban']

# Scan lebih luas untuk menemukan semua skala
print("Scanning baris 1-200 untuk menemukan nama skala...")
print()

validity_scales = ['VRIN', 'TRIN', 'Fb', 'Fp', 'S']
found_scales = {}

for row_idx in range(1, 201):
    for col_idx in range(1, 10):  # Kolom A-J
        cell = ws.cell(row_idx, col_idx)
        if cell.value:
            cell_str = str(cell.value).strip()
            
            # Cek apakah ini nama skala validity
            for scale in validity_scales:
                if scale in cell_str:
                    print(f"Skala {scale} ditemukan di {cell.coordinate} (baris {row_idx})")
                    
                    # Cari baris formula
                    formula_rows = []
                    for offset in range(0, 10):
                        check_row = row_idx + offset
                        has_formula = False
                        for check_col in range(4, 27):
                            check_cell = ws.cell(check_row, check_col)
                            if check_cell.value and isinstance(check_cell.value, str) and 'IF(' in check_cell.value:
                                has_formula = True
                                break
                        if has_formula:
                            formula_rows.append(check_row)
                    
                    if formula_rows:
                        found_scales[scale] = formula_rows
                        print(f"  Formula di baris: {formula_rows}")
                    
                    break

print()
print(f"Total skala validity ditemukan: {len(found_scales)}")
print()

# Load mapping yang sudah ada
with open('question_mappings.json', 'r', encoding='utf-8') as f:
    question_mappings = json.load(f)

# Convert keys to int
question_mappings = {int(k): v for k, v in question_mappings.items()}

# Mapping cell ke nomor pertanyaan
column_mapping = [
    ('D', 1, 60),
    ('F', 61, 120),
    ('H', 121, 180),
    ('J', 181, 240),
    ('L', 241, 300),
    ('N', 301, 360),
    ('P', 361, 420),
    ('R', 421, 480),
    ('T', 481, 540),
    ('V', 541, 567),
]

cell_to_question = {}
for col, start_q, end_q in column_mapping:
    start_row = 8
    for i in range(start_q, end_q + 1):
        row = start_row + (i - start_q)
        cell_addr = f"{col}{row}"
        cell_to_question[cell_addr] = i

def extract_cell_from_formula(formula):
    match = re.search(r'IF\(([A-Z]+\d+)=', formula)
    if match:
        return match.group(1)
    return None

def get_keyed_direction(formula):
    match = re.search(r'IF\([A-Z]+\d+=1,(\d+),IF\([A-Z]+\d+=2,(\d+)', formula)
    if match:
        true_value = int(match.group(1))
        false_value = int(match.group(2))
        return true_value > false_value
    return True

# Proses skala validity yang ditemukan
print("=" * 80)
print("EKSTRAKSI FORMULA VALIDITY SCALES")
print("=" * 80)
print()

for scale_name, rows in found_scales.items():
    print(f"Memproses skala {scale_name}...")
    question_count = 0
    
    for row in rows:
        for col_idx in range(4, 27):
            cell = ws.cell(row, col_idx)
            
            if cell.value and isinstance(cell.value, str) and 'IF(' in cell.value:
                formula = cell.value
                ref_cell = extract_cell_from_formula(formula)
                
                if ref_cell and ref_cell in cell_to_question:
                    question_num = cell_to_question[ref_cell]
                    keyed_dir = get_keyed_direction(formula)
                    
                    if scale_name not in question_mappings[question_num]['scales']:
                        question_mappings[question_num]['scales'].append(scale_name)
                        question_count += 1
                    
                    if len(question_mappings[question_num]['scales']) == 1:
                        question_mappings[question_num]['keyed_direction'] = keyed_dir
    
    print(f"  Ditemukan {question_count} pertanyaan untuk skala {scale_name}")

print()
print("=" * 80)
print("HASIL AKHIR")
print("=" * 80)
print()

# Hitung statistik
questions_with_scales = sum(1 for m in question_mappings.values() if len(m['scales']) > 0)
print(f"Total pertanyaan dengan mapping: {questions_with_scales} dari 567")
print()

# Statistik per skala
all_scales = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 
              'VRIN', 'TRIN', 'Fb', 'Fp', 'S']

print("Statistik per skala:")
for scale_name in all_scales:
    count = sum(1 for m in question_mappings.values() if scale_name in m['scales'])
    print(f"  {scale_name:5s}: {count:3d} pertanyaan")

# Simpan hasil
with open('question_mappings.json', 'w', encoding='utf-8') as f:
    json.dump(question_mappings, f, indent=2, ensure_ascii=False)

print()
print("Hasil disimpan ke: question_mappings.json")
print()
print("=" * 80)
print("SELESAI")
print("=" * 80)
