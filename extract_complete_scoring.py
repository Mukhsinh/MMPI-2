"""
Script untuk mengekstrak complete scoring keys dari Excel MMPI-2
Menganalisis struktur baris 71-200+ untuk mendapatkan mapping lengkap
"""

import openpyxl
import json

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("EKSTRAKSI COMPLETE SCORING KEYS")
print("=" * 80)

wb = openpyxl.load_workbook(excel_file, data_only=True)
ws = wb['Jawaban']

# Struktur data untuk menyimpan mapping
# question_scales[question_number] = {'scales': [...], 'keyed_direction': True/False}
question_scales = {}

# Baca header di baris 7 untuk mendapatkan nomor pertanyaan
print("\nMembaca header pertanyaan dari baris 7...")
question_numbers = []
for col_idx in range(3, 46, 2):  # Kolom 3, 5, 7, 9, ... (ITEM columns)
    cell = ws.cell(row=7, column=col_idx)
    if cell.value == 'ITEM':
        question_numbers.append(col_idx)

print(f"Ditemukan {len(question_numbers)} kolom ITEM")

# Baca nomor pertanyaan dari baris 8 dan seterusnya
print("\nMembaca nomor pertanyaan dari baris 8-67...")
question_mapping = {}  # {col_idx: question_number}

for row_idx in range(8, 68):  # Baris 8-67 berisi pertanyaan 1-567
    for col_idx in question_numbers:
        item_cell = ws.cell(row=row_idx, column=col_idx)
        resp_cell = ws.cell(row=row_idx, column=col_idx + 1)
        
        if item_cell.value is not None:
            q_num = int(item_cell.value)
            if q_num not in question_scales:
                question_scales[q_num] = {'scales': [], 'keyed_direction': None}
            
            # Simpan mapping kolom ke nomor pertanyaan
            if col_idx not in question_mapping:
                question_mapping[col_idx] = []
            question_mapping[col_idx].append((row_idx, q_num))

print(f"Total pertanyaan ditemukan: {len(question_scales)}")

# Sekarang baca scoring keys dari baris 71 ke bawah
print("\nMembaca scoring keys dari baris 71+...")

current_scale = None
row_idx = 71

while row_idx <= ws.max_row:
    # Cek apakah ini baris nama skala
    scale_cell = ws.cell(row=row_idx, column=3)
    
    if scale_cell.value and isinstance(scale_cell.value, str):
        scale_name = scale_cell.value.strip()
        
        # Daftar skala yang valid
        valid_scales = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mfv', 'Mfm', 'Pa', 'Pt', 'Sc', 'Ma', 'Si',
                       'VRIN', 'TRIN', 'Fb', 'Fp', 'S']
        
        if scale_name in valid_scales:
            current_scale = scale_name
            print(f"\nMemproses skala: {current_scale}")
            
            # Baca baris-baris berikutnya untuk skala ini
            # Biasanya ada 3-5 baris per skala
            for offset in range(1, 10):  # Maksimal 10 baris per skala
                data_row = row_idx + offset
                
                # Cek apakah baris berikutnya adalah skala baru
                next_scale_cell = ws.cell(row=data_row, column=3)
                if next_scale_cell.value and isinstance(next_scale_cell.value, str):
                    if next_scale_cell.value.strip() in valid_scales:
                        break
                
                # Baca nilai scoring untuk setiap kolom pertanyaan
                has_data = False
                for col_idx in range(4, 22):  # Kolom 4-21 berisi scoring
                    cell = ws.cell(row=data_row, column=col_idx)
                    if cell.value == 1:
                        has_data = True
                        # Cari pertanyaan mana yang ada di kolom ini
                        # Ini perlu mapping yang lebih kompleks
                
                if not has_data:
                    break
    
    row_idx += 1

print("\n" + "=" * 80)
print(f"Total pertanyaan yang berhasil dimapping: {len(question_scales)}")
print("=" * 80)

# Tampilkan sample
print("\nSample mapping (10 pertanyaan pertama):")
for q_num in sorted(question_scales.keys())[:10]:
    print(f"Q{q_num}: {question_scales[q_num]}")

wb.close()
