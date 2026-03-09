#!/usr/bin/env python3
"""
Ekstrak scoring keys dari Excel MMPI-2 untuk pertanyaan 370-567
"""

import pandas as pd
import json

def analyze_excel_structure():
    """Analisis struktur Excel untuk menemukan scoring keys"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("📖 Membaca Excel...")
    xl = pd.ExcelFile(excel_file)
    
    # Baca sheet Jawaban dengan header yang benar
    print("\n🔍 Analisis sheet Jawaban...")
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    # Cari baris yang berisi header skala
    # Biasanya ada baris dengan nama skala seperti Hs, D, Hy, dll
    for idx in range(min(100, len(df))):
        row = df.iloc[idx]
        row_str = ' '.join([str(x) for x in row if pd.notna(x)])
        
        # Cek apakah baris ini berisi nama skala
        if 'Hs' in row_str and 'D' in row_str and 'Hy' in row_str:
            print(f"\n✅ Header skala ditemukan di baris {idx}")
            print(f"Data: {row_str}")
            
            # Ambil beberapa baris setelah header untuk melihat struktur
            print("\nData setelah header:")
            for i in range(idx, min(idx+10, len(df))):
                print(f"Baris {i}: {df.iloc[i].tolist()[:15]}")
            break
    
    # Cari bagian yang berisi scoring keys (biasanya di bagian bawah)
    print("\n\n🔍 Mencari scoring keys di bagian bawah sheet...")
    
    # Mulai dari baris 600 ke bawah (setelah data jawaban responden)
    for idx in range(600, len(df)):
        row = df.iloc[idx]
        row_str = ' '.join([str(x) for x in row if pd.notna(x)])
        
        # Cek apakah ada kata kunci seperti "KEY", "KUNCI", "SCORING"
        if any(keyword in row_str.upper() for keyword in ['KEY', 'KUNCI', 'SCORING', 'SKALA']):
            print(f"\n✅ Kemungkinan scoring keys di baris {idx}")
            print(f"Data: {row_str}")
            
            # Tampilkan beberapa baris sekitar area ini
            print("\nKonteks:")
            for i in range(max(idx-2, 0), min(idx+10, len(df))):
                row_data = df.iloc[i].tolist()
                non_nan = [x for x in row_data if pd.notna(x)]
                if non_nan:
                    print(f"Baris {i}: {non_nan[:20]}")
    
    # Coba cari pola: nomor pertanyaan diikuti dengan nama skala
    print("\n\n🔍 Mencari pola nomor pertanyaan + skala...")
    
    for idx in range(len(df)):
        row = df.iloc[idx]
        
        # Cek apakah ada nomor 370-380 di baris ini
        for col_idx, val in enumerate(row):
            if pd.notna(val):
                try:
                    num = int(float(val))
                    if 370 <= num <= 380:
                        print(f"\n✅ Nomor {num} ditemukan di baris {idx}, kolom {col_idx}")
                        # Tampilkan seluruh baris
                        row_data = df.iloc[idx].tolist()
                        print(f"Data baris: {[x for x in row_data if pd.notna(x)][:20]}")
                        
                        # Tampilkan beberapa baris sekitar
                        print("Konteks:")
                        for i in range(max(idx-2, 0), min(idx+5, len(df))):
                            context_row = df.iloc[i].tolist()
                            non_nan = [x for x in context_row if pd.notna(x)]
                            if non_nan:
                                print(f"  Baris {i}: {non_nan[:15]}")
                        break
                except:
                    pass

def main():
    print("=" * 80)
    print("EKSTRAKSI SCORING KEYS DARI EXCEL")
    print("=" * 80)
    
    analyze_excel_structure()

if __name__ == "__main__":
    main()
