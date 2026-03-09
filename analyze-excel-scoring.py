"""
Script untuk menganalisis file Excel MMPI-2 Software Skoring secara detail
Mencari informasi tentang:
1. Mapping pertanyaan ke skala
2. Keyed direction untuk setiap pertanyaan
3. Rumus scoring yang digunakan
"""

import pandas as pd
import numpy as np
import json

excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'

print("=" * 80)
print("ANALISIS DETAIL FILE EXCEL MMPI-2 SOFTWARE SKORING")
print("=" * 80)
print()

# Baca semua sheets
xl = pd.ExcelFile(excel_file)
print(f"Sheets tersedia: {xl.sheet_names}")
print()

# Analisis Sheet Jawaban
print("=" * 80)
print("SHEET: Jawaban")
print("=" * 80)

df_jawaban = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
print(f"Dimensi: {df_jawaban.shape}")
print()

# Cari baris yang berisi data jawaban (ITEM dan RESP)
print("Mencari struktur data jawaban...")
for idx in range(min(100, len(df_jawaban))):
    row = df_jawaban.iloc[idx]
    row_str = ' '.join([str(x) for x in row if pd.notna(x)])
    if 'ITEM' in row_str and 'RESP' in row_str:
        print(f"Baris {idx}: Header data jawaban ditemukan")
        print(f"Isi: {row_str[:200]}")
        print()
        
        # Tampilkan beberapa baris data setelah header
        print("Data jawaban (10 baris pertama):")
        for i in range(idx+1, min(idx+11, len(df_jawaban))):
            print(f"Baris {i}: {df_jawaban.iloc[i].tolist()[:10]}")
        break

print()

# Analisis Sheet Laporan - cari informasi scoring
print("=" * 80)
print("SHEET: Laporan")
print("=" * 80)

df_laporan = pd.read_excel(excel_file, sheet_name='Laporan', header=None)
print(f"Dimensi: {df_laporan.shape}")
print()

# Cari informasi tentang skala
print("Mencari informasi skala...")
scale_keywords = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 
                  'VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S',
                  'Raw', 'T-Score', 'Skor']

for idx in range(len(df_laporan)):
    row = df_laporan.iloc[idx]
    row_str = ' '.join([str(x) for x in row if pd.notna(x)])
    
    # Cek apakah baris ini berisi informasi skala
    if any(keyword in row_str for keyword in scale_keywords):
        print(f"Baris {idx}: {row_str[:150]}")
        
        # Jika ini seperti header tabel, tampilkan beberapa baris berikutnya
        if 'Raw' in row_str or 'T-Score' in row_str or any(scale in row_str for scale in ['Hs', 'D', 'Hy']):
            print("  Data berikutnya:")
            for i in range(idx+1, min(idx+6, len(df_laporan))):
                next_row = df_laporan.iloc[i]
                next_str = ' '.join([str(x) for x in next_row if pd.notna(x)])
                if next_str.strip():
                    print(f"  Baris {i}: {next_str[:150]}")
            print()

print()

# Analisis Sheet Interpretation
print("=" * 80)
print("SHEET: Interpretation")
print("=" * 80)

df_interp = pd.read_excel(excel_file, sheet_name='Interpretation', header=None)
print(f"Dimensi: {df_interp.shape}")
print()

# Cari informasi interpretasi
print("Mencari informasi interpretasi...")
for idx in range(min(50, len(df_interp))):
    row = df_interp.iloc[idx]
    row_str = ' '.join([str(x) for x in row if pd.notna(x)])
    if row_str.strip() and len(row_str) > 20:
        print(f"Baris {idx}: {row_str[:150]}")

print()

# Coba cari formula atau rumus di Excel
print("=" * 80)
print("MENCARI FORMULA/RUMUS")
print("=" * 80)

# Baca dengan opengpyxl untuk melihat formula
try:
    from openpyxl import load_workbook
    wb = load_workbook(excel_file, data_only=False)
    
    for sheet_name in wb.sheetnames:
        print(f"\nSheet: {sheet_name}")
        ws = wb[sheet_name]
        
        formula_count = 0
        for row in ws.iter_rows(max_row=100):
            for cell in row:
                if cell.value and isinstance(cell.value, str) and cell.value.startswith('='):
                    formula_count += 1
                    if formula_count <= 10:  # Tampilkan 10 formula pertama
                        print(f"  {cell.coordinate}: {cell.value}")
        
        if formula_count > 10:
            print(f"  ... dan {formula_count - 10} formula lainnya")
        elif formula_count == 0:
            print(f"  Tidak ada formula ditemukan")
            
except ImportError:
    print("openpyxl tidak tersedia, skip analisis formula")
except Exception as e:
    print(f"Error saat membaca formula: {e}")

print()
print("=" * 80)
print("ANALISIS SELESAI")
print("=" * 80)
