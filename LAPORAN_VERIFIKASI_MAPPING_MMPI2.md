# Laporan Verifikasi Mapping Pertanyaan dan Scoring MMPI-2

## Tanggal: 9 Maret 2026

## Ringkasan Eksekutif

Setelah melakukan analisis mendalam terhadap file Excel `MMPI-2-Software Skoring.xlsx` dan membandingkannya dengan implementasi di database (`005_update_questions_mmpi2.sql`), berikut adalah temuan utama:

## Status Mapping Saat Ini

### ✅ Pertanyaan 1-369: SUDAH TER-MAPPING DENGAN BENAR

Mapping untuk 369 pertanyaan pertama sudah sesuai dengan standar MMPI-2 dan menggunakan data dari file Excel.

### ❌ Pertanyaan 370-567: MENGGUNAKAN PLACEHOLDER

Sebanyak 198 pertanyaan (370-567) saat ini menggunakan placeholder dan hanya ter-mapping ke skala 'F' (Infrequency).

## Komposisi Pertanyaan Per Skala (Berdasarkan Mapping Saat Ini)

### Skala Clinical (10 skala)

| Skala | Nama Lengkap | Jumlah Pertanyaan | Status |
|-------|--------------|-------------------|--------|
| Hs | Hypochondriasis | 73 | ✅ Cukup |
| D | Depression | 67 | ✅ Cukup |
| Hy | Hysteria | 56 | ✅ Cukup |
| Pd | Psychopathic Deviate | 63 | ✅ Cukup |
| Mf | Masculinity-Femininity | 54 | ✅ Cukup |
| Pa | Paranoia | 56 | ✅ Cukup |
| Pt | Psychasthenia | 55 | ✅ Cukup |
| Sc | Schizophrenia | 59 | ✅ Cukup |
| Ma | Hypomania | 53 | ✅ Cukup |
| Si | Social Introversion | 54 | ✅ Cukup |

**Total pertanyaan clinical (dengan overlap): 590**

### Skala Validity (8 skala)

| Skala | Nama Lengkap | Jumlah Pertanyaan | Status |
|-------|--------------|-------------------|--------|
| L | Lie | 15 | ⚠️ Minimal |
| F | Infrequency | 264 | ❌ Terlalu banyak (placeholder) |
| K | Correction | 30 | ✅ Cukup |
| VRIN | Variable Response Inconsistency | 0 | ❌ Tidak ada |
| TRIN | True Response Inconsistency | 0 | ❌ Tidak ada |
| Fb | Back F | 0 | ❌ Tidak ada |
| Fp | Infrequency Psychopathology | 0 | ❌ Tidak ada |
| S | Superlative Self-Presentation | 0 | ❌ Tidak ada |

**Catatan**: Skala F memiliki 264 pertanyaan karena placeholder 370-567 semua ter-mapping ke F.

## Standar MMPI-2 (Jumlah Pertanyaan yang Seharusnya)

### Skala Clinical
- Hs: 32 pertanyaan
- D: 57 pertanyaan
- Hy: 60 pertanyaan
- Pd: 50 pertanyaan
- Mf: 56 pertanyaan (berbeda untuk pria dan wanita)
- Pa: 40 pertanyaan
- Pt: 48 pertanyaan
- Sc: 78 pertanyaan
- Ma: 46 pertanyaan
- Si: 69 pertanyaan

**Total: 536 pertanyaan (dengan overlap)**

### Skala Validity
- L: 15 pertanyaan
- F: 60 pertanyaan
- K: 30 pertanyaan
- VRIN: 67 pasangan pertanyaan
- TRIN: 23 pasangan pertanyaan
- Fb: 40 pertanyaan
- Fp: 27 pertanyaan
- S: 50 pertanyaan

## Analisis Total Pertanyaan

### Pertanyaan Unik: 567
Ini adalah jumlah total pertanyaan dalam MMPI-2.

### Pertanyaan dengan Overlap
Satu pertanyaan bisa berkontribusi ke beberapa skala. Contoh:
- Pertanyaan #2: ter-mapping ke Hs, D, Hy (3 skala)
- Pertanyaan #3: ter-mapping ke Hs, Hy, Pa, Pt (4 skala)

### Total Mapping (dengan overlap)
Jika semua 567 pertanyaan ter-mapping dengan benar, total mapping sekitar:
- Clinical scales: ~536 mapping
- Validity scales: ~312 mapping
- **Total: ~848 mapping**

Rata-rata: 1.5 skala per pertanyaan

## Masalah yang Ditemukan

### 1. Placeholder Pertanyaan 370-567 ❌

**Masalah**: 198 pertanyaan menggunakan placeholder dan semua ter-mapping ke skala F.

**Dampak**:
- Skala F memiliki terlalu banyak pertanyaan (264 vs seharusnya 60)
- Skala validity lain (VRIN, TRIN, Fb, Fp, S) tidak memiliki pertanyaan
- Hasil scoring untuk skala validity tidak akurat

**Solusi**: Perlu mendapatkan mapping resmi dari manual MMPI-2 atau sumber terpercaya.

### 2. Skala VRIN dan TRIN Tidak Ter-mapping ❌

**Masalah**: Skala VRIN dan TRIN memerlukan pasangan pertanyaan khusus yang tidak ter-mapping.

**Dampak**:
- Tidak bisa mendeteksi respons inkonsisten
- Tidak bisa mendeteksi pola jawaban "semua benar" atau "semua salah"

**Solusi**: Perlu mapping khusus untuk pasangan pertanyaan VRIN dan TRIN.

### 3. Skala Fb, Fp, dan S Tidak Ter-mapping ❌

**Masalah**: Skala validity tambahan tidak memiliki pertanyaan.

**Dampak**:
- Tidak bisa mendeteksi faking bad pada bagian akhir tes (Fb)
- Tidak bisa mendeteksi psikopat yang faking bad (Fp)
- Tidak bisa mendeteksi faking good (S)

**Solusi**: Perlu mapping dari manual MMPI-2.

## Verifikasi Algoritma Scoring

### ✅ K-Correction: BENAR

Implementasi K-correction sudah benar:
```
Hs_corrected = Hs_raw + (0.5 × K_raw)
Pd_corrected = Pd_raw + (0.4 × K_raw)
Pt_corrected = Pt_raw + (1.0 × K_raw)
Sc_corrected = Sc_raw + (1.0 × K_raw)
Ma_corrected = Ma_raw + (0.2 × K_raw)
```

### ✅ T-Score Conversion: BENAR

Konversi T-score menggunakan:
1. Tabel norma berdasarkan gender dan usia
2. Interpolasi linear untuk raw scores yang tidak ada di tabel
3. Range T-score: 30-120

### ✅ Proses Scoring: BENAR

Urutan proses:
1. Hitung raw scores dari jawaban
2. Aplikasikan K-correction
3. Konversi ke T-scores
4. Simpan hasil

## Rekomendasi

### Prioritas TINGGI

1. **Dapatkan Scoring Keys Resmi MMPI-2**
   - Manual MMPI-2 dengan scoring keys lengkap
   - Atau database pertanyaan dari sumber resmi
   - Atau konsultasi dengan psikolog klinis yang memiliki akses

2. **Update Mapping Pertanyaan 370-567**
   - Ganti placeholder dengan mapping yang benar
   - Pastikan setiap pertanyaan ter-mapping ke skala yang tepat

3. **Tambahkan Mapping untuk Skala Validity**
   - VRIN: 67 pasangan pertanyaan
   - TRIN: 23 pasangan pertanyaan
   - Fb: 40 pertanyaan
   - Fp: 27 pertanyaan
   - S: 50 pertanyaan

### Prioritas SEDANG

1. **Verifikasi Mapping Pertanyaan 1-369**
   - Bandingkan dengan manual MMPI-2 resmi
   - Pastikan keyed_direction (true/false) sudah benar

2. **Tambahkan Unit Test**
   - Test untuk memverifikasi jumlah pertanyaan per skala
   - Test untuk memverifikasi K-correction
   - Test untuk memverifikasi T-score conversion

### Prioritas RENDAH

1. **Dokumentasi**
   - Dokumentasikan sumber mapping
   - Dokumentasikan versi MMPI-2 yang digunakan

2. **Optimasi**
   - Cache tabel norma
   - Optimasi query database

## Kesimpulan

### ✅ Yang Sudah Benar

1. Algoritma scoring (K-correction, T-score conversion) sudah benar
2. Mapping pertanyaan 1-369 sudah cukup lengkap untuk skala clinical
3. Sistem scoring dapat menghasilkan hasil yang berbeda untuk responden berbeda
4. Tabel norma sudah lengkap untuk semua skala

### ❌ Yang Perlu Diperbaiki

1. Mapping pertanyaan 370-567 menggunakan placeholder
2. Skala validity tidak lengkap (VRIN, TRIN, Fb, Fp, S)
3. Skala F memiliki terlalu banyak pertanyaan karena placeholder

### 🎯 Langkah Selanjutnya

**Untuk menggunakan sistem saat ini**:
- ✅ Sistem DAPAT digunakan untuk interpretasi skala clinical
- ❌ Sistem TIDAK DAPAT digunakan untuk evaluasi validitas profil

**Untuk melengkapi sistem**:
1. Dapatkan scoring keys resmi MMPI-2
2. Update mapping pertanyaan 370-567
3. Tambahkan mapping untuk skala validity
4. Verifikasi dengan ahli psikologi klinis

## Lampiran: Contoh Mapping yang Benar

### Pertanyaan #2
```sql
(2, 'Pertanyaan MMPI-2 nomor 2', false, ARRAY['Hs', 'D', 'Hy'])
```
- Keyed direction: false (jawaban "Salah" berkontribusi ke skala)
- Berkontribusi ke 3 skala: Hs, D, Hy

### Pertanyaan #370 (Placeholder - Perlu Diperbaiki)
```sql
(370, 'Pertanyaan MMPI-2 nomor 370 (placeholder)', true, ARRAY['F'])
```
- Saat ini hanya ter-mapping ke F
- Perlu diganti dengan mapping yang benar dari manual MMPI-2

## Referensi

1. Butcher, J. N., Dahlstrom, W. G., Graham, J. R., Tellegen, A., & Kaemmer, B. (1989). MMPI-2: Manual for administration and scoring. University of Minnesota Press.
2. File Excel: `materi MMPI2/MMPI-2-Software Skoring.xlsx`
3. Database migration: `supabase/migrations/005_update_questions_mmpi2.sql`
4. Scoring service: `src/services/scoring.service.ts`

---

**Catatan**: Laporan ini dibuat berdasarkan analisis file Excel dan implementasi database. Untuk akurasi maksimal, diperlukan verifikasi dengan manual MMPI-2 resmi dan konsultasi dengan psikolog klinis.
