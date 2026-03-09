#!/usr/bin/env python3
"""
Script untuk menganalisis struktur detail file Excel MMPI-2
"""

import pandas as pd
import numpy as np

def analyze_sheet_structure(excel_file):
    """Analisis struktur setiap sheet dalam file Excel"""
    
    print("=" * 80)
    print("ANALISIS STRUKTUR FILE EXCEL MMPI-2")
    print("=" * 80)
    
    xl_file = pd.ExcelFile(excel_file)
    
    for sheet_name in xl_file.sheet_names:
        print(f"\n{'=' * 80}")
        print(f"SHEET: {sheet_name}")
        print(f"{'=' * 80}")
        
        try:
            # Baca sheet
            df = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
            
            print(f"\nDimensi: {df.shape[0]} baris x {df.shape[1]} kolom")
            
            # Tampilkan 20 baris pertama
            print(f"\n20 Baris Pertama:")
            print("-" * 80)
            for idx in range(min(20, len(df))):
                row_data = df.iloc[idx].tolist()
                # Hanya tampilkan kolom yang tidak kosong
                non_empty = [str(val) for val in row_data if pd.notna(val)]
                if non_empty:
                    print(f"Baris {idx}: {' | '.join(non_empty[:10])}")
            
            # Cari pola yang mungkin menunjukkan mapping pertanyaan
            print(f"\n\nAnalisis Pola:")
            print("-" * 80)
            
            # Cari baris yang berisi nama skala
            scale_names = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 
                          'L', 'F', 'K', 'VRIN', 'TRIN', 'Fb', 'Fp', 'S']
            
            for idx, row in df.iterrows():
                row_str = ' '.join([str(val) for val in row if pd.notna(val)])
                for scale in scale_names:
                    if scale in row_str:
                        print(f"Baris {idx} mengandung '{scale}': {row_str[:100]}")
                        break
            
            # Cari kolom yang mungkin berisi nomor pertanyaan (1-567)
            print(f"\n\nKolom dengan Angka 1-567:")
            print("-" * 80)
            
            for col_idx in range(df.shape[1]):
                col_data = df.iloc[:, col_idx].dropna()
                # Cek apakah kolom berisi angka dalam range 1-567
                numeric_vals = []
                for val in col_data:
                    try:
                        num = float(val)
                        if 1 <= num <= 567 and num == int(num):
                            numeric_vals.append(int(num))
                    except:
                        pass
                
                if len(numeric_vals) >= 5:  # Minimal 5 angka valid
                    print(f"Kolom {col_idx}: {len(numeric_vals)} angka valid")
                    print(f"  Range: {min(numeric_vals)} - {max(numeric_vals)}")
                    print(f"  Sample: {numeric_vals[:10]}")
            
        except Exception as e:
            print(f"Error membaca sheet: {str(e)}")

if __name__ == '__main__':
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    try:
        analyze_sheet_structure(excel_file)
    except FileNotFoundError:
        print(f"Error: File '{excel_file}' tidak ditemukan!")
    except Exception as e:
        print(f"Error: {str(e)}")
