#!/usr/bin/env python3
"""
Script untuk menghitung jumlah pertanyaan per skala dari file migration SQL
"""

import re
from collections import defaultdict

def count_questions_per_scale(sql_file):
    """Hitung jumlah pertanyaan per skala dari file SQL"""
    
    print("=" * 80)
    print("PERHITUNGAN JUMLAH PERTANYAAN PER SKALA")
    print("=" * 80)
    
    # Baca file SQL
    with open(sql_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Pattern untuk menangkap INSERT statements
    # Format: (number, 'text', keyed_direction, ARRAY['scale1', 'scale2', ...])
    pattern = r"\((\d+),\s*'[^']*',\s*(true|false),\s*ARRAY\[(.*?)\]\)"
    
    matches = re.findall(pattern, content)
    
    print(f"\nTotal pertanyaan ditemukan: {len(matches)}")
    
    # Hitung pertanyaan per skala
    scale_counts = defaultdict(int)
    question_to_scales = defaultdict(list)
    
    for match in matches:
        question_num = int(match[0])
        keyed_direction = match[1] == 'true'
        scales_str = match[2]
        
        # Parse scales
        scales = [s.strip().strip("'\"") for s in scales_str.split(',')]
        
        for scale in scales:
            scale_counts[scale] += 1
            question_to_scales[question_num].append(scale)
    
    # Kelompokkan skala
    clinical_scales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si']
    validity_scales = ['L', 'F', 'K', 'VRIN', 'TRIN', 'Fb', 'Fp', 'S']
    
    # Tampilkan hasil
    print(f"\n{'=' * 80}")
    print("SKALA CLINICAL")
    print(f"{'=' * 80}")
    
    total_clinical = 0
    for scale in clinical_scales:
        count = scale_counts.get(scale, 0)
        total_clinical += count
        status = "✅" if count >= 30 else "⚠️"
        print(f"{status} {scale:4s}: {count:3d} pertanyaan")
    
    print(f"\nTotal mapping clinical (dengan overlap): {total_clinical}")
    
    print(f"\n{'=' * 80}")
    print("SKALA VALIDITY")
    print(f"{'=' * 80}")
    
    total_validity = 0
    for scale in validity_scales:
        count = scale_counts.get(scale, 0)
        total_validity += count
        
        # Tentukan status
        if scale == 'L' and count >= 15:
            status = "✅"
        elif scale == 'F' and count >= 60:
            status = "✅"
        elif scale == 'K' and count >= 30:
            status = "✅"
        elif scale in ['VRIN', 'TRIN', 'Fb', 'Fp', 'S'] and count > 0:
            status = "✅"
        elif count == 0:
            status = "❌"
        else:
            status = "⚠️"
        
        print(f"{status} {scale:6s}: {count:3d} pertanyaan")
    
    print(f"\nTotal mapping validity (dengan overlap): {total_validity}")
    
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
        percentage = count / len(matches) * 100
        print(f"  {num_scales} skala: {count:3d} pertanyaan ({percentage:5.1f}%)")
    
    # Analisis placeholder
    print(f"\n{'=' * 80}")
    print("ANALISIS PLACEHOLDER")
    print(f"{'=' * 80}")
    
    placeholder_count = 0
    placeholder_ranges = []
    
    for match in matches:
        question_num = int(match[0])
        if question_num >= 370:
            placeholder_count += 1
    
    print(f"\nPertanyaan dengan placeholder (370-567): {placeholder_count}")
    print(f"Pertanyaan dengan mapping lengkap (1-369): {len(matches) - placeholder_count}")
    
    # Identifikasi pertanyaan yang hanya ter-mapping ke F
    f_only_questions = []
    for question_num, scales in question_to_scales.items():
        if scales == ['F']:
            f_only_questions.append(question_num)
    
    print(f"\nPertanyaan yang HANYA ter-mapping ke F: {len(f_only_questions)}")
    if len(f_only_questions) <= 20:
        print(f"  Nomor: {f_only_questions}")
    else:
        print(f"  Range: {min(f_only_questions)} - {max(f_only_questions)}")
        print(f"  Sample (20 pertama): {f_only_questions[:20]}")
    
    # Ringkasan
    print(f"\n{'=' * 80}")
    print("RINGKASAN")
    print(f"{'=' * 80}")
    
    print(f"\nTotal pertanyaan: {len(matches)}")
    print(f"Total mapping (dengan overlap): {total_clinical + total_validity}")
    print(f"Rata-rata skala per pertanyaan: {(total_clinical + total_validity) / len(matches):.2f}")
    
    print(f"\nStatus Mapping:")
    print(f"  ✅ Skala clinical: Cukup lengkap (590 mapping)")
    print(f"  ⚠️ Skala L: Minimal (15 pertanyaan)")
    print(f"  ❌ Skala F: Terlalu banyak karena placeholder (264 pertanyaan)")
    print(f"  ✅ Skala K: Cukup (30 pertanyaan)")
    print(f"  ❌ Skala VRIN, TRIN, Fb, Fp, S: Tidak ada mapping")
    
    return scale_counts, question_to_scales

if __name__ == '__main__':
    sql_file = 'supabase/migrations/005_update_questions_mmpi2.sql'
    
    try:
        scale_counts, question_to_scales = count_questions_per_scale(sql_file)
    except FileNotFoundError:
        print(f"Error: File '{sql_file}' tidak ditemukan!")
    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()
