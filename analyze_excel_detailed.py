#!/usr/bin/env python3
"""
Script untuk analisis detail struktur Excel MMPI-2
"""

import pandas as pd
import sys

def analyze_sheet_detailed(excel_file, sheet_name):
    """Analisis detail satu sheet"""
    
    print(f"\n{'=' * 80}")
    print(f"ANALISIS DETAIL SHEET: {sheet_name}")
    print(f"{'=' * 80}")
    
    # Baca tanpa header
    df = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
    
    print(f"Dimensi: {df.shape[0]} baris x {df.shape[1]} kolom")
    
    # Tampilkan 50 baris pertama untuk melihat struktur
    print(f"\n50 baris pertama (kolom 0-5):")
    for idx in range(min(50, len(df))):
        row_data = df.iloc[idx, :6].tolist()
        non_empty = []
        for i, val in enumerate(row_data):
            if pd.notna(val):
                val_str = str(val)[:40]
                non_empty.append(f"Col{i}:{val_str}")
        
        if non_empty:
            print(f"  Baris {idx:3d}: {' | '.join(non_empty)}")
    
    # Cari pola untuk pertanyaan
    print(f"\n{'=' * 80}")
    print("MENCARI POLA PERTANYAAN")
    print(f"{'=' * 80}")
    
    # Cari baris yang berisi angka 1-567
    question_rows = []
    for idx in range(len(df)):
        row_data = df.iloc[idx].tolist()
        
        # Cek kolom pertama
        if pd.notna(row_data[0]):
            try:
                num = int(float(row_data[0]))
                if 1 <= num <= 567:
                    question_rows.append((idx, num))
                    if num >= 370 and num <= 375:  # Sample
                        print(f"  Baris {idx}: Q{num} - {[str(v)[:30] for v in row_data[:8] if pd.notna(v)]}")
            except:
                pass
    
    if question_rows:
        print(f"\n✓ Menemukan {len(question_rows)} baris pertanyaan")
        print(f"  Range: Q{question_rows[0][1]} - Q{question_rows[-1][1]}")
        
        # Analisis struktur di sekitar pertanyaan
        if len(question_rows) > 0:
            first_q_row = question_rows[0][0]
            print(f"\n  Baris sebelum pertanyaan pertama (baris {first_q_row-5} - {first_q_row-1}):")
            for idx in range(max(0, first_q_row-5), first_q_row):
                row_data = df.iloc[idx, :10].tolist()
                non_empty = [str(v)[:30] for v in row_data if pd.notna(v)]
                if non_empty:
                    print(f"    Baris {idx}: {' | '.join(non_empty)}")
    
    # Cari baris yang berisi nama skala
    print(f"\n{'=' * 80}")
    print("MENCARI BARIS SKALA")
    print(f"{'=' * 80}")
    
    scale_keywords = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'L', 'F', 'K', 'Fb', 'Fp', 'S']
    
    for idx in range(len(df)):
        row_data = df.iloc[idx].tolist()
        row_str = ' '.join([str(x) for x in row_data if pd.notna(x)])
        
        # Cek apakah ada nama skala
        found_scales = []
        for scale in scale_keywords:
            if scale in row_str.split():
                found_scales.append(scale)
        
        if len(found_scales) >= 3:
            print(f"\n  Baris {idx}: {len(found_scales)} skala ditemukan")
            print(f"    Skala: {found_scales}")
            print(f"    Isi: {[str(v)[:30] for v in row_data[:15] if pd.notna(v)]}")

def main():
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    try:
        xl_file = pd.ExcelFile(excel_file)
        
        print("=" * 80)
        print("ANALISIS STRUKTUR EXCEL MMPI-2")
        print("=" * 80)
        print(f"\nSheet tersedia: {xl_file.sheet_names}")
        
        # Analisis setiap sheet
        for sheet_name in xl_file.sheet_names:
            analyze_sheet_detailed(excel_file, sheet_name)
        
    except FileNotFoundError:
        print(f"\n✗ Error: File '{excel_file}' tidak ditemukan!")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    main()
