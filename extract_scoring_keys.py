"""
Script untuk mengekstrak scoring keys dari Excel MMPI-2
Fokus pada baris 71-98 yang tampaknya berisi informasi skala
"""

import openpyxl
import json

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("EKSTRAKSI SCORING KEYS DARI EXCEL")
print("=" * 80)

wb = openpyxl.load_workbook(excel_file, data_only=True)
ws = wb['Jawaban']

print(f"\nMenganalisis baris 71-120 untuk menemukan scoring keys...")
print("=" * 80)

# Baca baris 71-120 untuk melihat struktur scoring
for row_idx in range(71, 121):
    row_data = []
    for col_idx in range(1, min(46, ws.max_column + 1)):
        cell = ws.cell(row=row_idx, column=col_idx)
        if cell.value is not None and cell.value != '':
            row_data.append(f"[Col{col_idx}]={cell.value}")
    
    if row_data:
        print(f"\nRow {row_idx}:")
        print(' | '.join(row_data[:20]))  # Tampilkan 20 kolom pertama

wb.close()

print("\n" + "=" * 80)
print("ANALISIS SELESAI")
print("=" * 80)
