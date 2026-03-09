#!/usr/bin/env python3
"""
Script untuk generate SQL migration dari file mapping yang ada
Membantu melengkapi migration 022 dengan data yang tersedia
"""

import json
import sys

def load_existing_mapping():
    """Load mapping yang sudah ada dari question_mappings.json"""
    
    try:
        with open('question_mappings.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        print("✓ Berhasil load question_mappings.json")
        return data
    except FileNotFoundError:
        print("✗ File question_mappings.json tidak ditemukan")
        return None
    except Exception as e:
        print(f"✗ Error loading file: {e}")
        return None

def analyze_mapping_370_567(mapping_data):
    """Analisis mapping untuk pertanyaan 370-567"""
    
    print("\n" + "=" * 80)
    print("ANALISIS MAPPING PERTANYAAN 370-567")
    print("=" * 80)
    
    questions_370_567 = {}
    empty_mapping_count = 0
    has_mapping_count = 0
    
    for q_num in range(370, 568):
        q_key = str(q_num)
        if q_key in mapping_data:
            q_data = mapping_data[q_key]
            questions_370_567[q_num] = q_data
            
            if not q_data.get('scales') or len(q_data['scales']) == 0:
                empty_mapping_count += 1
            else:
                has_mapping_count += 1
    
    print(f"\nTotal pertanyaan 370-567: {len(questions_370_567)}")
    print(f"Pertanyaan tanpa mapping: {empty_mapping_count}")
    print(f"Pertanyaan dengan mapping: {has_mapping_count}")
    
    if has_mapping_count > 0:
        print(f"\n✓ Menemukan {has_mapping_count} pertanyaan yang sudah memiliki mapping!")
        print("\nContoh pertanyaan dengan mapping:")
        
        count = 0
        for q_num, q_data in questions_370_567.items():
            if q_data.get('scales') and len(q_data['scales']) > 0:
                print(f"  Q{q_num}: {q_data['scales']} (keyed: {q_data.get('keyed_direction')})")
                count += 1
                if count >= 10:
                    break
    
    return questions_370_567

def generate_sql_inserts(questions_370_567):
    """Generate SQL INSERT statements untuk mapping yang ada"""
    
    print("\n" + "=" * 80)
    print("GENERATE SQL INSERT STATEMENTS")
    print("=" * 80)
    
    sql_statements = []
    
    for q_num in sorted(questions_370_567.keys()):
        q_data = questions_370_567[q_num]
        scales = q_data.get('scales', [])
        
        if scales and len(scales) > 0:
            # Untuk setiap skala, buat INSERT statement
            for scale in scales:
                # Tentukan keyed_direction
                # Jika keyed_direction adalah dict, ambil untuk skala ini
                # Jika boolean, gunakan untuk semua skala
                keyed = q_data.get('keyed_direction')
                if isinstance(keyed, dict):
                    keyed_value = keyed.get(scale, True)
                else:
                    keyed_value = keyed if keyed is not None else True
                
                sql = f"({q_num}, '{scale}', {str(keyed_value).lower()})"
                sql_statements.append(sql)
    
    if sql_statements:
        print(f"\n✓ Generated {len(sql_statements)} SQL INSERT statements")
        
        # Buat SQL lengkap
        full_sql = "-- Mapping yang sudah ada untuk pertanyaan 370-567\n"
        full_sql += "INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES\n"
        full_sql += ",\n".join(sql_statements)
        full_sql += ";\n"
        
        # Simpan ke file
        output_file = "migration_022_inserts.sql"
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(full_sql)
        
        print(f"✓ SQL statements disimpan ke: {output_file}")
        
        # Tampilkan sample
        print("\nSample SQL (10 baris pertama):")
        for stmt in sql_statements[:10]:
            print(f"  {stmt}")
    else:
        print("\n✗ Tidak ada mapping yang bisa di-generate")
    
    return sql_statements

def analyze_scale_distribution(questions_370_567):
    """Analisis distribusi skala untuk pertanyaan 370-567"""
    
    print("\n" + "=" * 80)
    print("DISTRIBUSI SKALA UNTUK PERTANYAAN 370-567")
    print("=" * 80)
    
    scale_counts = {}
    
    for q_num, q_data in questions_370_567.items():
        scales = q_data.get('scales', [])
        for scale in scales:
            scale_counts[scale] = scale_counts.get(scale, 0) + 1
    
    if scale_counts:
        print("\nJumlah pertanyaan per skala:")
        for scale in sorted(scale_counts.keys()):
            count = scale_counts[scale]
            print(f"  {scale}: {count} pertanyaan")
        
        print("\n" + "=" * 80)
        print("PERBANDINGAN DENGAN TARGET STANDAR MMPI-2")
        print("=" * 80)
        
        targets = {
            'F': 60, 'Fb': 40, 'Fp': 27, 'S': 50,
            'L': 15, 'K': 30,
            'Hs': 32, 'D': 57, 'Hy': 60, 'Pd': 50,
            'Mf': 56, 'Pa': 40, 'Pt': 48, 'Sc': 78,
            'Ma': 46, 'Si': 69
        }
        
        print("\nSkala | Saat Ini | Target | Selisih | Status")
        print("-" * 60)
        
        for scale in sorted(targets.keys()):
            current = scale_counts.get(scale, 0)
            target = targets[scale]
            diff = current - target
            
            if diff == 0:
                status = "✓ SESUAI"
            elif diff > 0:
                status = f"⚠ LEBIH {diff}"
            else:
                status = f"⚠ KURANG {abs(diff)}"
            
            print(f"{scale:4s} | {current:8d} | {target:6d} | {diff:7d} | {status}")
    else:
        print("\n✗ Tidak ada mapping untuk dianalisis")

def main():
    print("=" * 80)
    print("GENERATOR SQL MIGRATION UNTUK PERTANYAAN 370-567")
    print("=" * 80)
    
    # Load mapping yang ada
    mapping_data = load_existing_mapping()
    if not mapping_data:
        sys.exit(1)
    
    # Analisis mapping 370-567
    questions_370_567 = analyze_mapping_370_567(mapping_data)
    
    # Generate SQL inserts
    sql_statements = generate_sql_inserts(questions_370_567)
    
    # Analisis distribusi skala
    analyze_scale_distribution(questions_370_567)
    
    print("\n" + "=" * 80)
    print("SELESAI")
    print("=" * 80)
    print("\nLangkah selanjutnya:")
    print("1. Review file migration_022_inserts.sql")
    print("2. Lengkapi mapping yang masih kosong dengan scoring keys resmi")
    print("3. Verifikasi keyed_direction untuk setiap pertanyaan")
    print("4. Jalankan migration setelah semua data lengkap")

if __name__ == '__main__':
    main()
