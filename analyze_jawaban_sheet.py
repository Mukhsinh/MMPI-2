#!/usr/bin/env python3
"""
Analisis detail sheet Jawaban untuk menemukan struktur scoring keys
"""

import pandas as pd
import numpy as np
from pathlib import Path

def analyze_jawaban_sheet():
    """Analisis detail sheet Jawaban"""
    
    excel_file = Path("materi MMPI2/MMPI-2-Software Skoring.xlsx")
    
    print("📖 Membaca sheet Jawaban...")
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    print(f"\n📊 Dimensi: {df.shape[0]} baris x {df.shape[1]} kolom")
    
    # Tampilkan 20 baris pertama untuk melihat struktur
    print("\n📋 20 baris pertama:")
    print("=" * 120)
    for idx in range(min(20, len(df))):
        row_data = df.iloc[idx].tolist()
        # Tampilkan hanya kolom yang tidak NaN
        non_nan = [(i, val) for i, val in enumerate(row_data) if pd.notna(val)]
        if non_nan:
            print(f"Baris {idx:3d}: {non_nan}")
    
    # Cari baris yang mungkin berisi header skala
    print("\n\n🔍 Mencari header skala...")
    for idx in range(min(30, len(df))):
        row = df.iloc[idx]
        row_str = ' '.join([str(x) for x in row if pd.notna(x)])
        if any(scale in row_str for scale in ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'L', 'F', 'K']):
            print(f"Baris {idx}: {row_str}")
    
    # Cari kolom yang mungkin berisi nomor pertanyaan
    print("\n\n🔍 Mencari kolom nomor pertanyaan...")
    for col_idx in range(min(5, df.shape[1])):
        col_data = df.iloc[:, col_idx].dropna()
        # Cek apakah kolom berisi angka berurutan
        if len(col_data) > 100:
            numeric_data = pd.to_numeric(col_data, errors='coerce').dropna()
            if len(numeric_data) > 100:
                print(f"Kolom {col_idx}: {len(numeric_data)} nilai numerik")
                print(f"  Range: {numeric_data.min():.0f} - {numeric_data.max():.0f}")
                print(f"  Sample: {numeric_data.head(10).tolist()}")
    
    # Cari baris yang berisi angka 370-567
    print("\n\n🔍 Mencari baris dengan nomor 370-567...")
    for col_idx in range(min(5, df.shape[1])):
        col_data = df.iloc[:, col_idx]
        for idx, val in enumerate(col_data):
            if pd.notna(val):
                try:
                    num = int(float(val))
                    if 370 <= num <= 380:  # Cek beberapa nomor pertama
                        print(f"Baris {idx}, Kolom {col_idx}: Nomor {num}")
                        # Tampilkan baris lengkap
                        row_data = df.iloc[idx].tolist()
                        print(f"  Data baris: {[x for x in row_data if pd.notna(x)][:10]}")
                except:
                    pass
    
    # Simpan ke CSV untuk analisis manual
    output_file = "jawaban_sheet_raw.csv"
    df.to_csv(output_file, index=False)
    print(f"\n💾 Data mentah disimpan ke: {output_file}")
    
    return df

def main():
    print("=" * 120)
    print("ANALISIS DETAIL SHEET JAWABAN")
    print("=" * 120)
    
    df = analyze_jawaban_sheet()
    
    print("\n✅ Analisis selesai!")
    print("📝 Silakan periksa file jawaban_sheet_raw.csv untuk analisis lebih lanjut")

if __name__ == "__main__":
    main()
