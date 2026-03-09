#!/usr/bin/env python3
"""
Ekstrak scoring keys lengkap dari Excel
Fokus pada area setelah data responden
"""

import pandas as pd
import json

def extract_scoring_keys():
    """Ekstrak scoring keys dari Excel"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("📖 Membaca Excel...")
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    # Mulai dari baris 200 ke atas untuk melihat struktur
    print("\n🔍 Analisis area baris 180-250...")
    
    for idx in range(180, min(250, len(df))):
        row = df.iloc[idx]
        non_nan = [x for x in row if pd.notna(x)]
        
        if non_nan:
            # Cek apakah ada teks yang mengindikasikan skala
            row_str = ' '.join([str(x) for x in non_nan])
            
            if any(keyword in row_str for keyword in ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'L', 'F', 'K', 'VRIN', 'TRIN', 'Fb', 'Fp', 'S', 'Escala', 'Scale']):
                print(f"\n✅ Baris {idx}: {row_str[:100]}")
                
                # Tampilkan 5 baris setelahnya
                print("  Data setelahnya:")
                for i in range(idx+1, min(idx+6, len(df))):
                    next_row = df.iloc[i].tolist()
                    next_non_nan = [x for x in next_row if pd.notna(x)]
                    if next_non_nan:
                        print(f"    Baris {i}: {next_non_nan[:30]}")
    
    # Cari area yang berisi mapping skala untuk setiap pertanyaan
    print("\n\n🔍 Mencari tabel mapping pertanyaan ke skala...")
    
    # Biasanya ada tabel dengan format:
    # Nomor | Hs | D | Hy | Pd | ... dst
    # 1     | 0  | 0 | 0  | 0  | ...
    # 2     | 1  | 1 | 1  | 0  | ...
    
    for idx in range(200, min(400, len(df))):
        row = df.iloc[idx]
        
        # Cek apakah baris ini adalah header dengan nama skala
        row_values = [str(x).strip() for x in row if pd.notna(x)]
        
        # Hitung berapa banyak nama skala clinical
        clinical_scales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si']
        scale_matches = [s for s in clinical_scales if s in row_values]
        
        if len(scale_matches) >= 5:
            print(f"\n✅✅ HEADER SKALA DITEMUKAN di baris {idx}")
            print(f"Skala: {scale_matches}")
            print(f"Semua kolom: {row_values}")
            
            # Ini adalah header, sekarang ekstrak data scoring
            print("\n📊 Ekstrak scoring keys...")
            
            # Identifikasi posisi kolom untuk setiap skala
            scale_positions = {}
            for col_idx, val in enumerate(row):
                if pd.notna(val) and str(val).strip() in clinical_scales:
                    scale_positions[str(val).strip()] = col_idx
            
            print(f"Posisi kolom skala: {scale_positions}")
            
            # Ekstrak data untuk pertanyaan 370-567
            scoring_data = {}
            
            for data_idx in range(idx+1, min(idx+600, len(df))):
                data_row = df.iloc[data_idx]
                
                # Cek apakah ada nomor pertanyaan di kolom pertama
                first_val = data_row.iloc[0] if pd.notna(data_row.iloc[0]) else None
                
                if first_val:
                    try:
                        q_num = int(float(first_val))
                        
                        if 370 <= q_num <= 567:
                            # Ekstrak nilai untuk setiap skala
                            scales = []
                            for scale_name, col_pos in scale_positions.items():
                                val = data_row.iloc[col_pos]
                                if pd.notna(val) and val in [1, '1', 'T', 't', 'TRUE', 'True']:
                                    scales.append(scale_name)
                            
                            if scales:
                                scoring_data[q_num] = scales
                                print(f"  Q{q_num}: {scales}")
                    except:
                        pass
            
            if scoring_data:
                print(f"\n✅ Berhasil ekstrak {len(scoring_data)} pertanyaan")
                
                # Simpan ke file
                with open('scoring_keys_370_567.json', 'w', encoding='utf-8') as f:
                    json.dump(scoring_data, f, indent=2, ensure_ascii=False)
                
                print("💾 Disimpan ke: scoring_keys_370_567.json")
                return scoring_data
            
            break
    
    return None

def main():
    print("=" * 80)
    print("EKSTRAKSI SCORING KEYS LENGKAP")
    print("=" * 80)
    
    result = extract_scoring_keys()
    
    if not result:
        print("\n⚠️ Scoring keys tidak ditemukan di Excel")
        print("\n💡 Alternatif:")
        print("1. Periksa manual MMPI-2 untuk scoring keys")
        print("2. Gunakan database scoring yang terverifikasi")
        print("3. Konsultasi dengan psikolog klinis")

if __name__ == "__main__":
    main()
