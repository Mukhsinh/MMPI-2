"""
Script untuk menganalisis struktur Excel dan mengekstrak mapping skala
"""
import pandas as pd
import json

def analyze_excel_structure():
    """Analisis struktur Excel untuk menemukan mapping skala"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("Menganalisis struktur Excel MMPI-2...")
    print("="*80)
    
    # Baca sheet Jawaban tanpa header
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    
    print(f"\nDimensi sheet: {df.shape}")
    print(f"\nMencari baris yang berisi nama skala...")
    
    # Cari baris yang berisi nama skala (L, F, K, Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si)
    scale_names = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'Fb', 'Fp', 'S']
    
    for idx in range(min(50, len(df))):
        row_str = ' '.join([str(x) for x in df.iloc[idx] if pd.notna(x)])
        
        # Cek apakah baris ini berisi nama skala
        found_scales = [scale for scale in scale_names if scale in row_str.split()]
        
        if len(found_scales) >= 3:  # Jika menemukan minimal 3 nama skala
            print(f"\n✓ Baris {idx} kemungkinan berisi header skala:")
            print(f"  Skala yang ditemukan: {found_scales}")
            print(f"  Isi baris: {df.iloc[idx].tolist()[:20]}")
            
            # Coba baca dengan header di baris ini
            df_with_header = pd.read_excel(excel_file, sheet_name='Jawaban', header=idx)
            print(f"\n  Kolom setelah set header di baris {idx}:")
            print(f"  {df_with_header.columns.tolist()[:30]}")
            
            # Cek apakah ada kolom nomor pertanyaan
            if 'ITEM' in df_with_header.columns or 'No' in df_with_header.columns:
                print(f"\n  ✓ Menemukan kolom nomor pertanyaan!")
                
                # Tampilkan sample data
                print(f"\n  Sample data (10 baris pertama):")
                print(df_with_header.head(10))
                
                # Cari pertanyaan 370-567
                item_col = 'ITEM' if 'ITEM' in df_with_header.columns else 'No'
                df_with_header[item_col] = pd.to_numeric(df_with_header[item_col], errors='coerce')
                
                df_370_567 = df_with_header[(df_with_header[item_col] >= 370) & (df_with_header[item_col] <= 567)]
                
                if len(df_370_567) > 0:
                    print(f"\n  ✓ Menemukan {len(df_370_567)} pertanyaan 370-567!")
                    print(f"\n  Sample pertanyaan 370-375:")
                    print(df_370_567.head(6))
                    
                    # Simpan untuk analisis lebih lanjut
                    return df_with_header, idx
    
    return None, None

def main():
    df, header_row = analyze_excel_structure()
    
    if df is not None:
        print(f"\n{'='*80}")
        print(f"BERHASIL MENEMUKAN STRUKTUR DATA!")
        print(f"Header row: {header_row}")
        print(f"Total baris data: {len(df)}")
        print(f"{'='*80}")
    else:
        print(f"\n{'='*80}")
        print(f"TIDAK MENEMUKAN STRUKTUR DATA YANG SESUAI")
        print(f"Perlu analisis manual lebih lanjut")
        print(f"{'='*80}")

if __name__ == "__main__":
    main()
