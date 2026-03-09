"""
Script untuk mengekstrak mapping pertanyaan 370-567 dari file Excel MMPI-2
"""
import pandas as pd
import json

def extract_questions_370_567():
    """Ekstrak pertanyaan 370-567 dari Excel MMPI-2"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("Membaca file Excel MMPI-2...")
    
    # Baca sheet Jawaban
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=None)
    print(f"Dimensi sheet Jawaban: {df.shape}")
    
    # Cari header row (baris dengan "ITEM")
    header_row = None
    for idx, row in df.iterrows():
        if 'ITEM' in str(row.values):
            header_row = idx
            print(f"Header ditemukan di baris {idx}")
            print(f"Header: {row.values}")
            break
    
    if header_row is None:
        print("Header tidak ditemukan!")
        return
    
    # Baca ulang dengan header yang benar
    df = pd.read_excel(excel_file, sheet_name='Jawaban', header=header_row)
    print(f"\nKolom yang tersedia: {df.columns.tolist()}")
    print(f"\nTotal baris data: {len(df)}")
    
    # Filter untuk pertanyaan 370-567
    # Data disusun dalam multiple kolom (ITEM, ITEM.1, ITEM.2, dst)
    all_questions = []
    
    # Cari semua kolom ITEM
    item_cols = [col for col in df.columns if col.startswith('ITEM')]
    resp_cols = [col for col in df.columns if col.startswith('RESP')]
    
    print(f"\nKolom ITEM yang ditemukan: {item_cols}")
    print(f"Kolom RESP yang ditemukan: {resp_cols}")
    
    # Ekstrak data dari setiap pasangan ITEM-RESP
    for i, item_col in enumerate(item_cols):
        resp_col = resp_cols[i] if i < len(resp_cols) else None
        
        # Konversi ke numeric
        df[item_col] = pd.to_numeric(df[item_col], errors='coerce')
        
        # Filter untuk pertanyaan yang valid
        valid_items = df[df[item_col].notna()]
        
        for idx, row in valid_items.iterrows():
            item_num = int(row[item_col])
            resp_val = row[resp_col] if resp_col and pd.notna(row[resp_col]) else None
            
            all_questions.append({
                'number': item_num,
                'response': str(resp_val) if resp_val is not None else None
            })
    
    # Sort by number
    all_questions.sort(key=lambda x: x['number'])
    
    # Filter untuk 370-567
    questions_370_567 = [q for q in all_questions if 370 <= q['number'] <= 567]
    
    print(f"\nTotal pertanyaan yang diekstrak: {len(all_questions)}")
    print(f"Pertanyaan 370-567: {len(questions_370_567)}")
    
    if questions_370_567:
        print(f"\nSample pertanyaan 370-375:")
        for q in questions_370_567[:6]:
            print(f"  {q}")
        
        # Simpan ke file
        with open('questions_370_567_raw.json', 'w', encoding='utf-8') as f:
            json.dump(questions_370_567, f, indent=2, ensure_ascii=False)
        
        print(f"\nData disimpan ke questions_370_567_raw.json")
    else:
        print("\nTidak ada pertanyaan 370-567 yang ditemukan!")
        print(f"Range pertanyaan yang ada: {min([q['number'] for q in all_questions])} - {max([q['number'] for q in all_questions])}")

if __name__ == "__main__":
    extract_questions_370_567()
