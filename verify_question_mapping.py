#!/usr/bin/env python3
"""
Script untuk memverifikasi dan menganalisis mapping pertanyaan MMPI-2
dari file Excel MMPI-2-Software Skoring.xlsx
"""

import pandas as pd
import json
from collections import defaultdict

def analyze_excel_mapping(excel_file):
    """Analisis mapping pertanyaan dari file Excel"""
    
    print("=" * 80)
    print("ANALISIS MAPPING PERTANYAAN MMPI-2")
    print("=" * 80)
    
    # Baca semua sheet dari Excel
    xl_file = pd.ExcelFile(excel_file)
    print(f"\nSheet yang tersedia: {xl_file.sheet_names}\n")
    
    # Dictionary untuk menyimpan mapping per skala
    scale_mappings = {}
    
    # Skala yang akan dianalisis
    scales = {
        'Clinical': ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'],
        'Validity': ['L', 'F', 'K', 'VRIN', 'TRIN', 'Fb', 'Fp', 'S']
    }
    
    # Analisis setiap skala
    for scale_type, scale_list in scales.items():
        print(f"\n{'=' * 80}")
        print(f"{scale_type} Scales")
        print(f"{'=' * 80}")
        
        for scale in scale_list:
            try:
                # Coba baca sheet untuk skala ini
                df = pd.read_excel(excel_file, sheet_name=scale)
                
                # Cari kolom yang berisi nomor pertanyaan
                question_cols = [col for col in df.columns if 'nomor' in str(col).lower() or 'no' in str(col).lower() or 'item' in str(col).lower()]
                
                if not question_cols:
                    # Coba cari di baris pertama
                    question_cols = [col for col in df.columns if isinstance(col, (int, float))]
                
                if question_cols:
                    questions = []
                    for col in question_cols:
                        vals = df[col].dropna().tolist()
                        questions.extend([int(v) for v in vals if isinstance(v, (int, float)) and 1 <= v <= 567])
                    
                    scale_mappings[scale] = sorted(set(questions))
                    print(f"\n{scale}: {len(scale_mappings[scale])} pertanyaan")
                    print(f"  Range: {min(scale_mappings[scale])} - {max(scale_mappings[scale])}")
                    print(f"  Pertanyaan: {scale_mappings[scale][:10]}..." if len(scale_mappings[scale]) > 10 else f"  Pertanyaan: {scale_mappings[scale]}")
                else:
                    print(f"\n{scale}: Tidak dapat menemukan kolom pertanyaan")
                    
            except Exception as e:
                print(f"\n{scale}: Error - {str(e)}")
    
    # Buat mapping terbalik: nomor pertanyaan -> list skala
    question_to_scales = defaultdict(list)
    for scale, questions in scale_mappings.items():
        for q in questions:
            question_to_scales[q].append(scale)
    
    # Analisis coverage
    print(f"\n{'=' * 80}")
    print("ANALISIS COVERAGE")
    print(f"{'=' * 80}")
    
    total_questions = 567
    mapped_questions = len(question_to_scales)
    unmapped_questions = total_questions - mapped_questions
    
    print(f"\nTotal pertanyaan MMPI-2: {total_questions}")
    print(f"Pertanyaan yang ter-mapping: {mapped_questions} ({mapped_questions/total_questions*100:.1f}%)")
    print(f"Pertanyaan yang belum ter-mapping: {unmapped_questions} ({unmapped_questions/total_questions*100:.1f}%)")
    
    # Tampilkan pertanyaan yang belum ter-mapping
    if unmapped_questions > 0:
        unmapped = [q for q in range(1, 568) if q not in question_to_scales]
        print(f"\nPertanyaan yang belum ter-mapping:")
        print(f"  Range: {min(unmapped)} - {max(unmapped)}")
        print(f"  Jumlah: {len(unmapped)}")
        if len(unmapped) <= 20:
            print(f"  Nomor: {unmapped}")
        else:
            print(f"  Nomor (20 pertama): {unmapped[:20]}")
    
    # Analisis distribusi pertanyaan per skala
    print(f"\n{'=' * 80}")
    print("DISTRIBUSI PERTANYAAN PER SKALA")
    print(f"{'=' * 80}")
    
    for scale_type, scale_list in scales.items():
        print(f"\n{scale_type} Scales:")
        for scale in scale_list:
            count = len(scale_mappings.get(scale, []))
            print(f"  {scale:6s}: {count:3d} pertanyaan")
    
    # Hitung total pertanyaan (dengan overlap)
    total_with_overlap = sum(len(questions) for questions in scale_mappings.values())
    print(f"\nTotal pertanyaan (dengan overlap): {total_with_overlap}")
    print(f"Rata-rata skala per pertanyaan: {total_with_overlap/mapped_questions:.2f}")
    
    # Analisis overlap
    print(f"\n{'=' * 80}")
    print("ANALISIS OVERLAP")
    print(f"{'=' * 80}")
    
    overlap_counts = defaultdict(int)
    for scales_list in question_to_scales.values():
        overlap_counts[len(scales_list)] += 1
    
    print("\nJumlah skala per pertanyaan:")
    for num_scales in sorted(overlap_counts.keys()):
        count = overlap_counts[num_scales]
        print(f"  {num_scales} skala: {count} pertanyaan ({count/mapped_questions*100:.1f}%)")
    
    # Simpan hasil ke JSON
    output = {
        'scale_mappings': scale_mappings,
        'question_to_scales': {str(k): v for k, v in question_to_scales.items()},
        'statistics': {
            'total_questions': total_questions,
            'mapped_questions': mapped_questions,
            'unmapped_questions': unmapped_questions,
            'total_with_overlap': total_with_overlap,
            'avg_scales_per_question': total_with_overlap/mapped_questions if mapped_questions > 0 else 0
        }
    }
    
    with open('question_mapping_analysis.json', 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f"\n{'=' * 80}")
    print("Hasil analisis disimpan ke: question_mapping_analysis.json")
    print(f"{'=' * 80}")
    
    return scale_mappings, question_to_scales

if __name__ == '__main__':
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    try:
        scale_mappings, question_to_scales = analyze_excel_mapping(excel_file)
    except FileNotFoundError:
        print(f"Error: File '{excel_file}' tidak ditemukan!")
        print("Pastikan file Excel ada di folder 'materi MMPI2/'")
    except Exception as e:
        print(f"Error: {str(e)}")
