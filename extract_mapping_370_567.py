#!/usr/bin/env python3
"""
Script untuk ekstrak mapping pertanyaan 370-567 dari file Excel MMPI-2
Menghasilkan data lengkap untuk migration SQL
"""

import pandas as pd
import json
from pathlib import Path

def extract_question_mapping():
    """Ekstrak mapping pertanyaan 370-567 dari Excel"""
    
    excel_file = Path("materi MMPI2/MMPI-2-Software Skoring.xlsx")
    
    if not excel_file.exists():
        print(f"❌ File tidak ditemukan: {excel_file}")
        return None
    
    print(f"📖 Membaca file: {excel_file}")
    
    # Baca semua sheet
    xl = pd.ExcelFile(excel_file)
    print(f"📋 Sheet yang tersedia: {xl.sheet_names}")
    
    # Coba baca sheet yang mungkin berisi pertanyaan
    possible_sheets = ['Soal', 'Questions', 'Items', 'MMPI-2', 'Sheet1']
    
    questions_data = []
    
    for sheet_name in xl.sheet_names:
        print(f"\n🔍 Memeriksa sheet: {sheet_name}")
        try:
            df = pd.read_excel(excel_file, sheet_name=sheet_name)
            print(f"   Kolom: {df.columns.tolist()}")
            print(f"   Jumlah baris: {len(df)}")
            
            # Tampilkan beberapa baris pertama
            print(f"   Preview data:")
            print(df.head(3))
            
            # Cek apakah ada kolom nomor pertanyaan
            num_cols = [col for col in df.columns if 'no' in str(col).lower() or 'nomor' in str(col).lower() or 'num' in str(col).lower()]
            if num_cols:
                print(f"   ✅ Kolom nomor ditemukan: {num_cols}")
            
            # Cek apakah ada kolom teks pertanyaan
            text_cols = [col for col in df.columns if 'text' in str(col).lower() or 'soal' in str(col).lower() or 'pertanyaan' in str(col).lower() or 'item' in str(col).lower()]
            if text_cols:
                print(f"   ✅ Kolom teks ditemukan: {text_cols}")
            
            # Cek apakah ada kolom skala
            scale_cols = [col for col in df.columns if 'skala' in str(col).lower() or 'scale' in str(col).lower()]
            if scale_cols:
                print(f"   ✅ Kolom skala ditemukan: {scale_cols}")
                
        except Exception as e:
            print(f"   ⚠️ Error membaca sheet: {e}")
    
    return None

def main():
    print("=" * 80)
    print("EKSTRAKSI MAPPING PERTANYAAN 370-567 DARI EXCEL MMPI-2")
    print("=" * 80)
    
    result = extract_question_mapping()
    
    if result:
        print("\n✅ Ekstraksi selesai!")
    else:
        print("\n⚠️ Perlu analisis manual untuk menentukan struktur data")

if __name__ == "__main__":
    main()
