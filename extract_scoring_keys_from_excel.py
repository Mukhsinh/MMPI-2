#!/usr/bin/env python3
"""
Script untuk mengekstrak scoring keys dari file Excel MMPI-2
Berdasarkan analisis, data scoring ada di sheet 'Jawaban' baris 72-115
"""

import pandas as pd
import json
from collections import defaultdict

def extract_scoring_keys(excel_file):
    """Ekstrak scoring keys dari sheet Jawaban"""
    
    print("=" * 80)
    print("EKSTRAKSI SCORING KEYS MMPI-2")
    print("=" * 80)
    
    # Baca sheet Jawaban
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    print(f"\nDimensi sheet: {df.shape[0]} baris x {df.shape[1]} kolom")
    
    # Dictionary untuk menyimpan mapping
    scale_mappings = {}
    
    # Skala yang akan diekstrak (berdasarkan analisis, ada di baris 72-115)
    # Format: Nama Skala | 0/1 untuk setiap pertanyaan
    
    # Cari baris yang berisi nama skala
    scale_rows = {}
    
    for idx in range(70, 120):  # Fokus pada area yang relevan
        try:
            row_data = df.iloc[idx].tolist()
            first_col = str(row_data[0]).strip() if pd.notna(row_data[0]) else ""
            
            # Cek apakah baris ini adalah baris skala
            scale_names = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mfv', 'Mfm', 'Pa', 'Pt', 'Sc', 'Ma', 'Si']
            
            for scale in scale_names:
                if first_col == scale or first_col.startswith(scale + ' '):
                    scale_rows[scale] = idx
                    print(f"Menemukan skala {scale} di baris {idx}")
                    break
        except:
            pass
    
    # Ekstrak data untuk setiap skala
    print(f"\n{'=' * 80}")
    print("EKSTRAKSI DATA PER SKALA")
    print(f"{'=' * 80}")
    
    for scale, row_idx in sorted(scale_rows.items()):
        row_data = df.iloc[row_idx].tolist()
        
        # Kolom 1-21 berisi nilai 0/1 untuk pertanyaan
        # Setiap kolom mewakili beberapa pertanyaan
        questions = []
        
        # Ekstrak nilai 0/1 dari kolom
        values = []
        for col_idx in range(1, 22):  # Kolom 1-21
            val = row_data[col_idx]
            if pd.notna(val) and str(val).strip() in ['0', '1']:
                values.append(int(val))
        
        print(f"\n{scale}: {len(values)} nilai ditemukan")
        print(f"  Nilai: {values[:20]}..." if len(values) > 20 else f"  Nilai: {values}")
        
        scale_mappings[scale] = values
    
    # Simpan hasil
    output = {
        'scale_mappings': scale_mappings,
        'scale_rows': scale_rows
    }
    
    with open('scoring_keys_extracted.json', 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f"\n{'=' * 80}")
    print("Hasil ekstraksi disimpan ke: scoring_keys_extracted.json")
    print(f"{'=' * 80}")
    
    # Analisis lebih detail untuk memahami struktur
    print(f"\n{'=' * 80}")
    print("ANALISIS STRUKTUR DETAIL")
    print(f"{'=' * 80}")
    
    # Tampilkan beberapa baris untuk memahami struktur
    print("\nBaris 72-80 (area skala validity):")
    for idx in range(72, 81):
        row_data = df.iloc[idx].tolist()
        non_empty = [str(val) for val in row_data[:10] if pd.notna(val)]
        print(f"Baris {idx}: {' | '.join(non_empty)}")
    
    print("\nBaris 80-90 (area skala clinical):")
    for idx in range(80, 91):
        row_data = df.iloc[idx].tolist()
        non_empty = [str(val) for val in row_data[:10] if pd.notna(val)]
        print(f"Baris {idx}: {' | '.join(non_empty)}")
    
    return scale_mappings

if __name__ == '__main__':
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    try:
        scale_mappings = extract_scoring_keys(excel_file)
    except FileNotFoundError:
        print(f"Error: File '{excel_file}' tidak ditemukan!")
    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()
