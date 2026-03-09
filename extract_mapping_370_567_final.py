#!/usr/bin/env python3
"""
Script untuk mengekstrak mapping lengkap pertanyaan 370-567 dari Excel MMPI-2
Mengekstrak: teks pertanyaan, keyed_direction, dan mapping skala
"""

import pandas as pd
import json
import sys
from collections import defaultdict

def analyze_excel_sheets(excel_file):
    """Analisis semua sheet dalam Excel untuk menemukan data"""
    
    print("=" * 80)
    print("ANALISIS STRUKTUR EXCEL MMPI-2")
    print("=" * 80)
    
    xl_file = pd.ExcelFile(excel_file)
    
    print(f"\nSheet yang tersedia: {xl_file.sheet_names}")
    
    for sheet_name in xl_file.sheet_names:
        print(f"\n{'=' * 80}")
        print(f"SHEET: {sheet_name}")
        print(f"{'=' * 80}")
        
        # Baca sheet tanpa header dulu
        df = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
        print(f"Dimensi: {df.shape[0]} baris x {df.shape[1]} kolom")
        
        # Tampilkan 10 baris pertama
        print(f"\n10 baris pertama:")
        for idx in range(min(10, len(df))):
            row_data = df.iloc[idx].tolist()
            non_empty = [str(val)[:50] for val in row_data[:10] if pd.notna(val)]
            if non_empty:
                print(f"  Baris {idx}: {' | '.join(non_empty)}")
        
        # Cari baris yang mungkin berisi nomor pertanyaan 370-567
        print(f"\nMencari pertanyaan 370-567...")
        for idx in range(min(100, len(df))):
            row_data = df.iloc[idx].tolist()
            
            # Cek apakah ada angka 370-567 di baris ini
            for val in row_data[:5]:  # Cek 5 kolom pertama
                if pd.notna(val):
                    try:
                        num = int(float(val))
                        if 370 <= num <= 567:
                            print(f"  ✓ Menemukan angka {num} di baris {idx}")
                            print(f"    Isi baris: {[str(v)[:50] for v in row_data[:10] if pd.notna(v)]}")
                            break
                    except:
                        pass

def extract_questions_from_sheet(excel_file, sheet_name='Jawaban'):
    """Ekstrak pertanyaan dari sheet tertentu"""
    
    print(f"\n{'=' * 80}")
    print(f"EKSTRAKSI DARI SHEET: {sheet_name}")
    print(f"{'=' * 80}")
    
    # Baca sheet tanpa header
    df = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
    
    # Cari baris header (yang berisi nama skala)
    scale_names = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si']
    header_row = None
    
    for idx in range(min(100, len(df))):
        row_str = ' '.join([str(x) for x in df.iloc[idx] if pd.notna(x)])
        found_scales = [scale for scale in scale_names if scale in row_str.split()]
        
        if len(found_scales) >= 5:  # Jika menemukan minimal 5 nama skala
            header_row = idx
            print(f"\n✓ Menemukan header di baris {idx}")
            print(f"  Skala: {found_scales}")
            break
    
    if header_row is None:
        print("✗ Tidak menemukan header skala")
        return None
    
    # Baca dengan header yang sudah ditemukan
    df = pd.read_excel(excel_file, sheet_name=sheet_name, header=header_row)
    
    print(f"\nKolom yang tersedia:")
    for i, col in enumerate(df.columns[:30]):
        print(f"  {i}: {col}")
    
    # Cari kolom nomor pertanyaan
    item_col = None
    for col in df.columns:
        if 'ITEM' in str(col).upper() or 'NO' in str(col).upper():
            item_col = col
            break
    
    if item_col is None:
        # Coba kolom pertama
        item_col = df.columns[0]
    
    print(f"\nMenggunakan kolom '{item_col}' sebagai nomor pertanyaan")
    
    # Konversi ke numeric
    df[item_col] = pd.to_numeric(df[item_col], errors='coerce')
    
    # Filter pertanyaan 370-567
    df_370_567 = df[(df[item_col] >= 370) & (df[item_col] <= 567)].copy()
    
    print(f"\n✓ Menemukan {len(df_370_567)} pertanyaan dalam range 370-567")
    
    if len(df_370_567) > 0:
        print(f"\nSample data (5 pertanyaan pertama):")
        print(df_370_567.head())
        
        # Identifikasi kolom skala
        scale_columns = {}
        for col in df.columns:
            col_str = str(col).strip()
            if col_str in scale_names or col_str in ['Fb', 'Fp', 'S', 'VRIN', 'TRIN']:
                scale_columns[col_str] = col
        
        print(f"\nKolom skala yang ditemukan: {list(scale_columns.keys())}")
        
        return df_370_567, scale_columns, item_col
    
    return None, None, None

def extract_complete_mapping(excel_file):
    """Ekstrak mapping lengkap untuk pertanyaan 370-567"""
    
    # Coba ekstrak dari sheet Jawaban
    result = extract_questions_from_sheet(excel_file, 'Jawaban')
    
    if result[0] is None:
        # Coba sheet lain
        xl_file = pd.ExcelFile(excel_file)
        for sheet_name in xl_file.sheet_names:
            if sheet_name != 'Jawaban':
                result = extract_questions_from_sheet(excel_file, sheet_name)
                if result[0] is not None:
                    break
    
    if result[0] is None:
        print("\n✗ Tidak dapat menemukan data pertanyaan 370-567")
        return None
    
    df_370_567, scale_columns, item_col = result
    
    # Ekstrak mapping untuk setiap pertanyaan
    questions_mapping = []
    
    print(f"\n{'=' * 80}")
    print("EKSTRAKSI MAPPING PER PERTANYAAN")
    print(f"{'=' * 80}")
    
    for idx, row in df_370_567.iterrows():
        question_num = int(row[item_col])
        
        # Ekstrak skala yang ter-mapping (nilai 1 atau True)
        mapped_scales = []
        keyed_direction = {}
        
        for scale_name, col in scale_columns.items():
            if col in row.index:
                val = row[col]
                if pd.notna(val):
                    # Cek apakah nilai adalah 1, True, atau 'T'
                    if val == 1 or val == '1' or val == True or str(val).upper() == 'T':
                        mapped_scales.append(scale_name)
                        keyed_direction[scale_name] = True
                    elif val == 0 or val == '0' or val == False or str(val).upper() == 'F':
                        # Nilai 0 atau False berarti pertanyaan ter-mapping tapi dengan keyed False
                        mapped_scales.append(scale_name)
                        keyed_direction[scale_name] = False
        
        # Cari teks pertanyaan (biasanya di kolom setelah nomor)
        question_text = None
        for col in df_370_567.columns:
            if col != item_col and col not in scale_columns.values():
                val = row[col]
                if pd.notna(val) and isinstance(val, str) and len(val) > 10:
                    question_text = val.strip()
                    break
        
        if not question_text:
            question_text = f"Pertanyaan MMPI-2 nomor {question_num} (placeholder)"
        
        questions_mapping.append({
            'number': question_num,
            'text': question_text,
            'scales': mapped_scales,
            'keyed_direction': keyed_direction
        })
        
        if question_num <= 375:  # Tampilkan sample
            print(f"\nQ{question_num}:")
            print(f"  Teks: {question_text[:60]}...")
            print(f"  Skala: {mapped_scales}")
            print(f"  Keyed: {keyed_direction}")
    
    return questions_mapping

def main():
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    try:
        # Analisis struktur Excel
        analyze_excel_sheets(excel_file)
        
        # Ekstrak mapping lengkap
        questions_mapping = extract_complete_mapping(excel_file)
        
        if questions_mapping:
            # Simpan hasil
            output_file = 'questions_370_567_complete_mapping.json'
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(questions_mapping, f, indent=2, ensure_ascii=False)
            
            print(f"\n{'=' * 80}")
            print("HASIL EKSTRAKSI")
            print(f"{'=' * 80}")
            print(f"Total pertanyaan: {len(questions_mapping)}")
            print(f"Output file: {output_file}")
            
            # Statistik
            total_mappings = sum(len(q['scales']) for q in questions_mapping)
            print(f"\nStatistik:")
            print(f"  Total mapping: {total_mappings}")
            print(f"  Rata-rata skala per pertanyaan: {total_mappings / len(questions_mapping):.2f}")
            
            # Hitung per skala
            scale_counts = defaultdict(int)
            for q in questions_mapping:
                for scale in q['scales']:
                    scale_counts[scale] += 1
            
            print(f"\nJumlah pertanyaan per skala:")
            for scale, count in sorted(scale_counts.items()):
                print(f"  {scale}: {count}")
        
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
