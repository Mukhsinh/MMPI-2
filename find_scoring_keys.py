#!/usr/bin/env python3
"""
Cari scoring keys di Excel - biasanya ada tabel yang menunjukkan
pertanyaan mana yang masuk ke skala apa
"""

import pandas as pd
import json

def search_scoring_area():
    """Cari area yang berisi scoring keys"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("📖 Membaca sheet Jawaban...")
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    print(f"Total baris: {len(df)}")
    
    # Cari di bagian bawah (setelah baris 200)
    print("\n🔍 Mencari area scoring keys (baris 200+)...")
    
    found_scoring = False
    for idx in range(200, len(df)):
        row = df.iloc[idx]
        
        # Cek apakah ada nama skala di baris ini
        row_values = [str(x) for x in row if pd.notna(x)]
        row_str = ' '.join(row_values)
        
        # Cek apakah baris ini berisi banyak nama skala
        scale_count = sum(1 for scale in ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'L', 'F', 'K', 'Fb', 'Fp', 'S'] if scale in row_values)
        
        if scale_count >= 5:  # Jika ada 5+ nama skala
            print(f"\n✅ Kemungkinan header scoring di baris {idx}")
            print(f"Skala ditemukan: {scale_count}")
            print(f"Data: {row_values[:25]}")
            
            # Tampilkan beberapa baris setelahnya
            print("\nData setelah header:")
            for i in range(idx, min(idx+15, len(df))):
                data = df.iloc[i].tolist()
                non_nan = [x for x in data if pd.notna(x)]
                if non_nan:
                    print(f"  Baris {i}: {non_nan[:25]}")
            
            found_scoring = True
            break
    
    if not found_scoring:
        print("\n⚠️ Scoring keys tidak ditemukan dengan pola header skala")
        print("Mencoba pola lain...")
        
        # Cari pola: baris dengan banyak angka 1 dan 0 (scoring keys biasanya 1=ya, 0=tidak)
        print("\n🔍 Mencari pola binary (1/0) untuk scoring...")
        
        for idx in range(200, min(400, len(df))):
            row = df.iloc[idx]
            
            # Hitung berapa banyak nilai 1 atau 0
            values = [x for x in row if pd.notna(x)]
            binary_count = sum(1 for x in values if x in [0, 1, '0', '1'])
            
            if binary_count >= 10:  # Jika ada 10+ nilai binary
                print(f"\n✅ Kemungkinan scoring keys di baris {idx}")
                print(f"Binary values: {binary_count}")
                print(f"Data: {values[:30]}")
                
                # Tampilkan konteks
                print("\nKonteks:")
                for i in range(max(idx-3, 0), min(idx+5, len(df))):
                    data = df.iloc[i].tolist()
                    non_nan = [x for x in data if pd.notna(x)]
                    if non_nan:
                        print(f"  Baris {i}: {non_nan[:25]}")
                break

def check_other_sheets():
    """Cek sheet lain untuk scoring keys"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    xl = pd.ExcelFile(excel_file)
    
    print("\n\n🔍 Memeriksa sheet lain...")
    
    for sheet_name in ['Laporan', 'Interpretation']:
        print(f"\n=== Sheet: {sheet_name} ===")
        df = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
        
        print(f"Dimensi: {df.shape}")
        
        # Cari baris dengan nama skala
        for idx in range(min(50, len(df))):
            row = df.iloc[idx]
            row_values = [str(x) for x in row if pd.notna(x)]
            
            scale_count = sum(1 for scale in ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'] if scale in row_values)
            
            if scale_count >= 3:
                print(f"\nBaris {idx} (skala: {scale_count}): {row_values[:20]}")

def main():
    print("=" * 80)
    print("PENCARIAN SCORING KEYS DI EXCEL")
    print("=" * 80)
    
    search_scoring_area()
    check_other_sheets()
    
    print("\n\n💡 CATATAN:")
    print("Jika scoring keys tidak ditemukan di Excel, kita perlu:")
    print("1. Gunakan manual MMPI-2 resmi")
    print("2. Atau gunakan database scoring yang sudah terverifikasi")
    print("3. Atau konsultasi dengan psikolog yang memiliki akses ke scoring keys")

if __name__ == "__main__":
    main()
