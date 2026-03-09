# Laporan Analisis Scoring MMPI-2

## Tanggal: 9 Maret 2026

## Ringkasan Eksekutif

Setelah pemeriksaan mendetail terhadap sistem scoring MMPI-2, ditemukan bahwa:

✅ **HASIL SCORING CLINICAL SCALES SUDAH BERBEDA** antara Eva dan Friska
❌ **MASALAH DITEMUKAN**: Mapping pertanyaan ke skala tidak lengkap di database

---

## Hasil Verifikasi Scoring

### Perbandingan T-Scores Clinical Scales

| Skala | Eva Raw | Friska Raw | Eva T-Score | Friska T-Score | Status |
|-------|---------|------------|-------------|----------------|--------|
| Hs    | 38      | 38         | 106.00      | 106.00         | ❌ IDENTIK |
| D     | 35      | 34         | 84.50       | 83.00          | ✅ BERBEDA |
| Hy    | 34      | 33         | 86.67       | 85.00          | ✅ BERBEDA |
| Pd    | 34      | 35         | 86.67       | 88.33          | ✅ BERBEDA |
| Mf    | 36      | 32         | 90.00       | 83.33          | ✅ BERBEDA |
| Pa    | 25      | 25         | 92.50       | 92.50          | ❌ IDENTIK |
| Pt    | 32      | 38         | 83.33       | 93.33          | ✅ BERBEDA |
| Sc    | 27      | 33         | 63.75       | 71.25          | ✅ BERBEDA |
| Ma    | 31      | 26         | 81.67       | 73.33          | ✅ BERBEDA |
| Si    | 29      | 27         | 66.25       | 63.75          | ✅ BERBEDA |

### Statistik
- **Total Skala Clinical**: 10
- **Skala Berbeda**: 8 (80%)
- **Skala Identik**: 2 (20%)

### Penjelasan Skala Identik
Skala Hs dan Pa identik karena **raw scores mereka memang sama**:
- **Hs**: Eva = 38, Friska = 38 → T-Score sama (106.00)
- **Pa**: Eva = 25, Friska = 25 → T-Score sama (92.50)

Ini NORMAL dan BENAR. Jika raw score sama, maka T-score juga harus sama.

---

## Masalah yang Ditemukan

### 1. Mapping Pertanyaan Tidak Lengkap

**Lokasi**: `supabase/migrations/005_seed_questions.sql`

**Masalah**:
- Hanya 100 pertanyaan pertama yang memiliki mapping skala yang benar
- Pertanyaan 101-567 adalah placeholder dengan mapping yang disederhanakan
- Setiap pertanyaan placeholder hanya memiliki 1 skala (berdasarkan modulo)

**Kode Bermasalah**:
```sql
-- Pertanyaan 101-567 menggunakan logic ini:
FOR i IN 101..567 LOOP
    INSERT INTO questions (number, text, keyed_direction, scales) VALUES
    (
        i,
        'Pertanyaan MMPI-2 nomor ' || i || ' (placeholder)',
        (i % 2 = 0),
        ARRAY[
            CASE 
                WHEN i % 10 = 0 THEN 'Hs'
                WHEN i % 10 = 1 THEN 'D'
                WHEN i % 10 = 2 THEN 'Hy'
                WHEN i % 10 = 3 THEN 'Pd'
                WHEN i % 10 = 4 THEN 'Mf'
                WHEN i % 10 = 5 THEN 'Pa'
                WHEN i % 10 = 6 THEN 'Pt'
                WHEN i % 10 = 7 THEN 'Sc'
                WHEN i % 10 = 8 THEN 'Ma'
                ELSE 'Si'
            END
        ]
    );
END LOOP;
```

**Dampak**:
- Setiap pertanyaan hanya berkontribusi ke 1 skala
- Dalam MMPI-2 asli, banyak pertanyaan berkontribusi ke multiple skala
- Ini menyebabkan raw scores tidak akurat

### 2. Skala Validity Tidak Lengkap

**Skala yang Terdampak**:
- K (Correction) - hanya 5 pertanyaan (seharusnya 30)
- VRIN (Variable Response Inconsistency) - hanya 2 pertanyaan (seharusnya 67 pairs)
- TRIN (True Response Inconsistency) - hanya 2 pertanyaan (seharusnya 23 pairs)
- Fb (Back F) - hanya 3 pertanyaan (seharusnya 40)
- Fp (Infrequency Psychopathology) - hanya 3 pertanyaan (seharusnya 27)
- S (Superlative Self-Presentation) - hanya 5 pertanyaan (seharusnya 50)

**Hasil**:
- K score = 0 untuk Eva dan Friska
- VRIN, TRIN, Fb, Fp, S = 0 untuk kedua responden
- K-correction tidak berfungsi dengan benar (karena K=0)

---

## Analisis Jawaban

### Statistik Perbedaan Jawaban
- **Total Pertanyaan**: 567
- **Jawaban Sama**: 399 (70.37%)
- **Jawaban Berbeda**: 168 (29.63%)

### Kesimpulan
Meskipun ada 168 jawaban berbeda (29.63%), perbedaan ini tidak sepenuhnya tercermin dalam raw scores karena mapping pertanyaan ke skala tidak lengkap.

---

## Dampak pada Scoring

### Yang Sudah Benar
✅ Rumus K-correction sudah benar (Hs+0.5K, Pd+0.4K, Pt+1.0K, Sc+1.0K, Ma+0.2K)
✅ Konversi T-score menggunakan tabel norma sudah benar
✅ Interpolasi linear untuk T-score sudah benar
✅ Proses scoring (raw → K-correction → T-score) sudah benar

### Yang Bermasalah
❌ Raw scores tidak akurat karena mapping pertanyaan tidak lengkap
❌ K-correction tidak berfungsi karena K score = 0
❌ Skala validity tidak dapat dievaluasi dengan benar

---

## Rekomendasi Perbaikan

### Prioritas TINGGI

#### 1. Lengkapi Mapping Pertanyaan ke Skala

**Sumber Data yang Diperlukan**:
- Manual MMPI-2 resmi dengan scoring keys
- Atau file Excel yang memiliki informasi lengkap tentang pertanyaan mana yang berkontribusi ke skala apa

**Yang Harus Dilakukan**:
1. Dapatkan scoring keys resmi MMPI-2 untuk semua 567 pertanyaan
2. Update migration file `005_seed_questions.sql` dengan mapping yang benar
3. Jalankan ulang migration untuk update database
4. Re-score semua test sessions yang sudah ada

#### 2. Verifikasi Teks Pertanyaan

**Masalah**:
- Pertanyaan 101-567 menggunakan teks placeholder
- Teks harus diganti dengan terjemahan Indonesia yang benar dari MMPI-2

**Yang Harus Dilakukan**:
1. Dapatkan teks lengkap 567 pertanyaan MMPI-2 dalam Bahasa Indonesia
2. Update teks pertanyaan di database
3. Verifikasi terjemahan dengan ahli psikologi

### Prioritas SEDANG

#### 3. Tambahkan Validasi

**Yang Harus Dilakukan**:
1. Tambahkan validasi untuk memastikan setiap skala memiliki jumlah pertanyaan yang benar
2. Tambahkan unit test untuk verifikasi mapping
3. Tambahkan warning jika K score = 0 (indikasi masalah)

### Prioritas RENDAH

#### 4. Dokumentasi

**Yang Harus Dilakukan**:
1. Dokumentasikan sumber scoring keys yang digunakan
2. Dokumentasikan proses verifikasi mapping
3. Tambahkan referensi ke manual MMPI-2 resmi

---

## Kesimpulan

### Status Saat Ini

**Sistem Scoring**:
- ✅ Algoritma scoring BENAR
- ✅ K-correction formula BENAR
- ✅ T-score conversion BENAR
- ❌ Data pertanyaan TIDAK LENGKAP

**Hasil Scoring Eva vs Friska**:
- ✅ Hasil SUDAH BERBEDA untuk 8 dari 10 skala clinical
- ✅ 2 skala identik karena raw scores memang sama (NORMAL)
- ⚠️ Akurasi hasil dipertanyakan karena mapping tidak lengkap

### Langkah Selanjutnya

1. **SEGERA**: Dapatkan scoring keys resmi MMPI-2
2. **SEGERA**: Update mapping pertanyaan ke skala
3. **SEGERA**: Re-score semua test sessions
4. **KEMUDIAN**: Verifikasi hasil dengan ahli psikologi
5. **KEMUDIAN**: Tambahkan validasi dan testing

---

## Catatan Penting

⚠️ **PERINGATAN**: Hasil scoring saat ini TIDAK DAPAT DIGUNAKAN untuk diagnosis klinis karena mapping pertanyaan tidak lengkap. Sistem harus diperbaiki terlebih dahulu sebelum digunakan dalam praktik klinis.

---

**Dibuat oleh**: Kiro AI Assistant  
**Tanggal**: 9 Maret 2026  
**Status**: ⚠️ MEMERLUKAN PERBAIKAN SEGERA
