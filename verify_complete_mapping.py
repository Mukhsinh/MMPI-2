#!/usr/bin/env python3
"""
Script untuk memverifikasi mapping pertanyaan MMPI-2 secara lengkap
Menghitung komposisi soal per skala dan memverifikasi dengan standar MMPI-2
"""

import re
from collections import defaultdict

def parse_sql_file(filename):
    """Parse file SQL migration untuk mengekstrak mapping pertanyaan"""
    questions = {}
    
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Pattern untuk menangkap INSERT statements
    pattern = r'\((\d+),\s*\'([^\']+)\',\s*(true|false),\s*ARRAY\[([^\]]+)\]\)'
    
    matches = re.findall(pattern, content)
    
    for match in matches:
        number = int(match[0])
        text = match[1]
        keyed_direction = match[2] == 'true'
        scales_str = match[3]
        
        # Parse scales array
        scales = [s.strip().strip("'\"") for s in scales_str.split(',')]
        
        questions[number] = {
            'text': text,
            'keyed_direction': keyed_direction,
            'scales': scales
        }
    
    return questions

def analyze_questions(questions):
    """Analisis mapping pertanyaan"""
    
    # Hitung jumlah pertanyaan per skala
    scale_counts = defaultdict(int)
    scale_questions = defaultdict(list)
    
    for num, q in questions.items():
        for scale in q['scales']:
            scale_counts[scale] += 1
            scale_questions[scale].append(num)
    
    # Hitung distribusi overlap
    overlap_distribution = defaultdict(int)
    for num, q in questions.items():
        num_scales = len(q['scales'])
        overlap_distribution[num_scales] += 1
    
    # Identifikasi placeholder
    placeholder_questions = []
    for num, q in questions.items():
        if 'placeholder' in q['text'].lower():
            placeholder_questions.append(num)
    
    return scale_counts, scale_questions, overlap_distribution, placeholder_questions

def print_report(questions, scale_counts, scale_questions, overlap_distribution, placeholder_questions):
    """Cetak laporan lengkap"""
    
    print("=" * 80)
    print("LAPORAN VERIFIKASI MAPPING PERTANYAAN MMPI-2")
    print("=" * 80)
    print()
    
    # 1. Ringkasan Umum
    print("1. RINGKASAN UMUM")
    print("-" * 80)
    print(f"Total pertanyaan: {len(questions)}")
    print(f"Pertanyaan dengan mapping lengkap: {len(questions) - len(placeholder_questions)}")
    print(f"Pertanyaan dengan placeholder: {len(placeholder_questions)}")
    if placeholder_questions:
        print(f"Range placeholder: {min(placeholder_questions)}-{max(placeholder_questions)}")
    print()
    
    # 2. Komposisi Pertanyaan per Skala
    print("2. KOMPOSISI PERTANYAAN PER SKALA")
    print("-" * 80)
    
    # Standar MMPI-2
    clinical_standards = {
        'Hs': 32, 'D': 57, 'Hy': 60, 'Pd': 50, 'Mf': 56,
        'Pa': 40, 'Pt': 48, 'Sc': 78, 'Ma': 46, 'Si': 69
    }
    
    validity_standards = {
        'L': 15, 'F': 60, 'K': 30,
        'VRIN': 67, 'TRIN': 23, 'Fb': 40, 'Fp': 27, 'S': 50
    }
    
    print("\nA. SKALA CLINICAL (10 skala)")
    print(f"{'Skala':<6} {'Nama Lengkap':<30} {'Saat Ini':>10} {'Standar':>10} {'Selisih':>10} {'Status':<15}")
    print("-" * 90)
    
    clinical_scales = {
        'Hs': 'Hypochondriasis',
        'D': 'Depression',
        'Hy': 'Hysteria',
        'Pd': 'Psychopathic Deviate',
        'Mf': 'Masculinity-Femininity',
        'Pa': 'Paranoia',
        'Pt': 'Psychasthenia',
        'Sc': 'Schizophrenia',
        'Ma': 'Hypomania',
        'Si': 'Social Introversion'
    }
    
    total_clinical = 0
    for scale, name in clinical_scales.items():
        current = scale_counts.get(scale, 0)
        standard = clinical_standards[scale]
        diff = current - standard
        total_clinical += current
        
        if diff == 0:
            status = "✅ SESUAI"
        elif abs(diff) <= 2:
            status = "⚠️ HAMPIR SESUAI"
        elif diff > 0:
            status = f"⚠️ LEBIH {diff}"
        else:
            status = f"⚠️ KURANG {abs(diff)}"
        
        print(f"{scale:<6} {name:<30} {current:>10} {standard:>10} {diff:>+10} {status:<15}")
    
    print("-" * 90)
    print(f"{'TOTAL':<6} {'':<30} {total_clinical:>10} {sum(clinical_standards.values()):>10}")
    print()
    
    print("\nB. SKALA VALIDITY (8 skala)")
    print(f"{'Skala':<6} {'Nama Lengkap':<35} {'Saat Ini':>10} {'Standar':>10} {'Selisih':>10} {'Status':<20}")
    print("-" * 100)
    
    validity_scales = {
        'L': 'Lie',
        'F': 'Infrequency',
        'K': 'Correction',
        'VRIN': 'Variable Response Inconsistency',
        'TRIN': 'True Response Inconsistency',
        'Fb': 'Back F',
        'Fp': 'Infrequency Psychopathology',
        'S': 'Superlative Self-Presentation'
    }
    
    total_validity = 0
    for scale, name in validity_scales.items():
        current = scale_counts.get(scale, 0)
        standard = validity_standards[scale]
        diff = current - standard
        total_validity += current
        
        if diff == 0:
            status = "✅ SESUAI"
        elif scale in ['VRIN', 'TRIN'] and current == 0:
            status = "❌ TIDAK ADA (pairs)"
        elif current == 0:
            status = "❌ TIDAK ADA"
        elif scale == 'F' and current > 200:
            status = f"❌ TERLALU BANYAK (+{diff})"
        elif abs(diff) <= 2:
            status = "⚠️ HAMPIR SESUAI"
        elif diff > 0:
            status = f"⚠️ LEBIH {diff}"
        else:
            status = f"⚠️ KURANG {abs(diff)}"
        
        print(f"{scale:<6} {name:<35} {current:>10} {standard:>10} {diff:>+10} {status:<20}")
    
    print("-" * 100)
    print(f"{'TOTAL':<6} {'':<35} {total_validity:>10} {sum(validity_standards.values()):>10}")
    print()
    
    # 3. Distribusi Overlap
    print("\n3. DISTRIBUSI OVERLAP PERTANYAAN")
    print("-" * 80)
    print(f"{'Jumlah Skala':<15} {'Jumlah Pertanyaan':>20} {'Persentase':>15}")
    print("-" * 80)
    
    total_questions = len(questions)
    for num_scales in sorted(overlap_distribution.keys()):
        count = overlap_distribution[num_scales]
        percentage = (count / total_questions) * 100
        print(f"{num_scales:<15} {count:>20} {percentage:>14.1f}%")
    
    print("-" * 80)
    avg_scales = sum(len(q['scales']) for q in questions.values()) / len(questions)
    print(f"Rata-rata skala per pertanyaan: {avg_scales:.2f}")
    print()
    
    # 4. Total Mapping
    print("\n4. TOTAL MAPPING (dengan overlap)")
    print("-" * 80)
    total_mappings = sum(len(q['scales']) for q in questions.values())
    print(f"Total mapping: {total_mappings}")
    print(f"Clinical scales: {total_clinical}")
    print(f"Validity scales: {total_validity}")
    print()
    
    # 5. Pertanyaan yang HANYA ter-mapping ke F
    print("\n5. PERTANYAAN YANG HANYA TER-MAPPING KE F")
    print("-" * 80)
    f_only_questions = [num for num, q in questions.items() if q['scales'] == ['F']]
    print(f"Jumlah pertanyaan yang HANYA ter-mapping ke F: {len(f_only_questions)}")
    if len(f_only_questions) > 0:
        print(f"Range: {min(f_only_questions)}-{max(f_only_questions)}")
        if len(placeholder_questions) > 0:
            print(f"Termasuk {len(placeholder_questions)} placeholder")
    print()
    
    # 6. Rekomendasi
    print("\n6. REKOMENDASI")
    print("-" * 80)
    
    issues = []
    
    # Check placeholder
    if len(placeholder_questions) > 0:
        issues.append(f"❌ PRIORITAS TINGGI: {len(placeholder_questions)} pertanyaan menggunakan placeholder")
    
    # Check F scale
    if scale_counts.get('F', 0) > 100:
        issues.append(f"❌ PRIORITAS TINGGI: Skala F memiliki {scale_counts['F']} pertanyaan (seharusnya 60)")
    
    # Check VRIN/TRIN
    if scale_counts.get('VRIN', 0) == 0:
        issues.append("❌ PRIORITAS TINGGI: Skala VRIN tidak ter-mapping (perlu 67 pairs)")
    if scale_counts.get('TRIN', 0) == 0:
        issues.append("❌ PRIORITAS TINGGI: Skala TRIN tidak ter-mapping (perlu 23 pairs)")
    
    # Check Fb, Fp, S
    if scale_counts.get('Fb', 0) == 0:
        issues.append("❌ PRIORITAS SEDANG: Skala Fb tidak ter-mapping (perlu 40 pertanyaan)")
    if scale_counts.get('Fp', 0) == 0:
        issues.append("❌ PRIORITAS SEDANG: Skala Fp tidak ter-mapping (perlu 27 pertanyaan)")
    if scale_counts.get('S', 0) == 0:
        issues.append("❌ PRIORITAS SEDANG: Skala S tidak ter-mapping (perlu 50 pertanyaan)")
    
    # Check clinical scales
    for scale, standard in clinical_standards.items():
        current = scale_counts.get(scale, 0)
        diff = abs(current - standard)
        if diff > 5:
            issues.append(f"⚠️ PRIORITAS RENDAH: Skala {scale} memiliki selisih {diff} pertanyaan dari standar")
    
    if len(issues) == 0:
        print("✅ Tidak ada masalah yang ditemukan!")
    else:
        for i, issue in enumerate(issues, 1):
            print(f"{i}. {issue}")
    
    print()
    print("=" * 80)
    print("AKHIR LAPORAN")
    print("=" * 80)

def main():
    """Main function"""
    filename = 'supabase/migrations/005_update_questions_mmpi2.sql'
    
    print("Membaca file SQL migration...")
    questions = parse_sql_file(filename)
    
    print(f"Berhasil membaca {len(questions)} pertanyaan")
    print()
    
    print("Menganalisis mapping...")
    scale_counts, scale_questions, overlap_distribution, placeholder_questions = analyze_questions(questions)
    
    print("Membuat laporan...")
    print()
    
    print_report(questions, scale_counts, scale_questions, overlap_distribution, placeholder_questions)
    
    # Simpan detail per skala ke file
    print("\nMenyimpan detail per skala ke file...")
    with open('detail_mapping_per_skala.txt', 'w', encoding='utf-8') as f:
        f.write("DETAIL MAPPING PERTANYAAN PER SKALA\n")
        f.write("=" * 80 + "\n\n")
        
        all_scales = sorted(set(scale_counts.keys()))
        for scale in all_scales:
            f.write(f"\nSKALA: {scale}\n")
            f.write("-" * 80 + "\n")
            f.write(f"Total pertanyaan: {scale_counts[scale]}\n")
            f.write(f"Nomor pertanyaan: {sorted(scale_questions[scale])}\n")
            f.write("\n")
    
    print("✅ Detail per skala disimpan ke: detail_mapping_per_skala.txt")

if __name__ == '__main__':
    main()
