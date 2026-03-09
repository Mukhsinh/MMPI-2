"""
Analisis struktur Excel MMPI-2 untuk menemukan mapping pertanyaan ke skala
"""

import pandas as pd
from openpyxl import load_workbook
import json

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("ANALISIS DETAIL STRUKTUR EXCEL MMPI-2")
print("=" * 80)
print()

# Load dengan openpyxl untuk akses formula
wb = load_workbook(excel_file, data_only=False)
ws = wb['Jawaban']

print("Memeriksa area perhitungan skala...")
print()

# Area yang mungkin berisi perhitungan skala (berdasarkan output sebelumnya)
# Skala ditemukan di kolom C, baris 73-91
scale_area_start = 70
scale_area_end = 100

print(f"Memeriksa baris {scale_area_start} sampai {scale_area_end}:")
print()

for row_idx in range(scale_area_start, scale_area_end):
    row_data = []
    for col_idx in range(1, 30):  # Kolom A sampai kolom sekitar AD
        cell = ws.cell(row_idx, col_idx)
        if cell.value:
            # Jika ada formula, tampilkan
            if isinstance(cell.value, str) and cell.value.startswith('='):
                row_data.append(f"{cell.coordinate}={cell.value[:80]}")
            else:
                row_data.append(f"{cell.coordinate}:{cell.value}")
    
    if row_data:
        print(f"Baris {row_idx}:")
        for item in row_data[:5]:  # Tampilkan 5 item pertama
            print(f"  {item}")
        if len(row_data) > 5:
            print(f"  ... dan {len(row_data) - 5} cell lainnya")
        print()

print()
print("=" * 80)
print("MEMERIKSA AREA SCORING DETAIL")
print("=" * 80)
print()

# Coba baca area yang lebih luas untuk menemukan tabel scoring
# Biasanya ada area yang menunjukkan pertanyaan mana yang berkontribusi ke skala

# Cek apakah ada sheet lain yang berisi informasi scoring
print("Sheets yang tersedia:")
for sheet_name in wb.sheetnames:
    print(f"  - {sheet_name}")
    ws_temp = wb[sheet_name]
    print(f"    Dimensi: {ws_temp.max_row} baris x {ws_temp.max_column} kolom")

print()
print("=" * 80)
print("MEMBACA AREA KUNCI SCORING")
print("=" * 80)
print()

# Berdasarkan analisis sebelumnya, data jawaban ada di baris 7 dst
# dengan format: ITEM, RESP, ITEM, RESP, ...
# Pertanyaan 1-60 di kolom C-D, 61-120 di kolom E-F, dst

# Mari kita lihat bagaimana formula menghitung raw score
# Cek kolom Y (kolom 25) yang mungkin berisi perhitungan
print("Memeriksa kolom Y (kolom 25) untuk perhitungan:")
for row_idx in range(70, 95):
    cell = ws.cell(row_idx, 25)
    if cell.value:
        if isinstance(cell.value, str) and cell.value.startswith('='):
            print(f"Y{row_idx}: {cell.value[:150]}")
        else:
            print(f"Y{row_idx}: {cell.value}")

print()
print("=" * 80)
print("ANALISIS FORMULA COUNTIF")
print("=" * 80)
print()

# Cari formula COUNTIF yang menghitung berapa banyak jawaban tertentu
# Formula ini akan memberitahu kita pertanyaan mana yang berkontribusi ke skala

# Scan seluruh area untuk menemukan formula COUNTIF
countif_formulas = []
for row_idx in range(1, min(200, ws.max_row + 1)):
    for col_idx in range(1, min(30, ws.max_column + 1)):
        cell = ws.cell(row_idx, col_idx)
        if cell.value and isinstance(cell.value, str):
            if 'COUNTIF' in cell.value.upper():
                countif_formulas.append({
                    'cell': cell.coordinate,
                    'row': row_idx,
                    'col': col_idx,
                    'formula': cell.value
                })

print(f"Ditemukan {len(countif_formulas)} formula COUNTIF")
print()

# Tampilkan beberapa contoh
print("Contoh formula COUNTIF (10 pertama):")
for i, formula_info in enumerate(countif_formulas[:10]):
    print(f"{i+1}. {formula_info['cell']}: {formula_info['formula'][:100]}")

print()
print("=" * 80)
print("SELESAI")
print("=" * 80)
