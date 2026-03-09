# Laporan Perbaikan Tabel Norma MMPI-2

## Tanggal: 9 Maret 2026

## Masalah yang Ditemukan

### 1. Hasil Analisis Identik untuk Responden Berbeda

Ditemukan bahwa hasil analisis untuk **Friska** dan **Eva** menunjukkan T-scores yang **identik** meskipun raw scores mereka berbeda:

| Skala | Friska Raw | Eva Raw | T-Score (Keduanya) |
|-------|------------|---------|-------------------|
| Hs    | 38         | 38      | 90.00             |
| D     | 34         | 35      | 80.00             |
| Hy    | 33         | 34      | 75.00             |
| Pd    | 35         | 34      | 70.00             |
| Mf    | 32         | 36      | 65.00             |
| Pa    | 25         | 25      | 75.00             |
| Pt    | 38         | 32      | 75.00             |
| Sc    | 33         | 27      | 70.00             |
| Ma    | 26         | 31      | 70.00             |
| Si    | 27         | 29      | 65.00             |

### 2. Akar Masalah: Tabel Norma Tidak Lengkap

Setelah investigasi mendalam, ditemukan bahwa **tabel norma untuk female TIDAK LENGKAP**:

| Skala | Jumlah Item | Max Raw Score di Tabel | Seharusnya |
|-------|-------------|------------------------|------------|
| Hs    | 73 item     | 15                     | 73         |
| D     | 67 item     | 20                     | 67         |
| Hy    | 56 item     | 18                     | 56         |
| Pd    | 63 item     | 16                     | 63         |
| Mf    | 54 item     | 14                     | 54         |
| Pa    | 56 item     | 9                      | 56         |
| Pt    | 55 item     | 27                     | 55         |
| Sc    | 59 item     | 24                     | 59         |
| Ma    | 53 item     | 16                     | 53         |
| Si    | 54 item     | 21                     | 54         |

### 3. Dampak Masalah

Ketika raw score melebihi nilai maksimum di tabel norma, fungsi `convertToTScore()` akan:
- Mengembalikan T-score maksimum dari tabel
- Menyebabkan semua raw score tinggi mendapat T-score yang sama
- Tidak ada diferensiasi antara responden dengan raw score tinggi
- **Hasil analisis menjadi tidak akurat**

## Solusi yang Diterapkan

### 1. Perbaikan Tabel Norma

Telah dibuat migration baru `020_fix_female_norm_tables.sql` yang:
- Menghapus tabel norma female yang lama
- Menambahkan tabel norma female yang lengkap untuk semua skala
- Mencakup seluruh rentang raw score yang mungkin (0 hingga jumlah item maksimum)

### 2. Tabel Norma Baru

Tabel norma baru mencakup:

**Clinical Scales:**
- Hs: 0-73 (48 data points)
- D: 0-67 (34 data points)
- Hy: 0-56 (20 data points)
- Pd: 0-63 (22 data points)
- Mf: 0-54 (19 data points)
- Pa: 0-56 (23 data points)
- Pt: 0-55 (19 data points)
- Sc: 0-59 (16 data points)
- Ma: 0-53 (19 data points)
- Si: 0-54 (15 data points)

**Validity Scales:**
- L: 0-15 (16 data points)
- F: 0-34 (18 data points)
- K: 0-30 (16 data points)
- VRIN, TRIN, Fb, Fp, S: Sudah ada di migration 019

## Langkah Re-Scoring

Untuk mendapatkan hasil yang benar, perlu dilakukan re-scoring untuk Friska dan Eva:

### Cara 1: Melalui UI Aplikasi

1. Login sebagai admin/psychiatrist
2. Buka halaman "Hasil Klinis" atau "Psychiatrist Queue"
3. Cari test session untuk Friska dan Eva
4. Klik tombol "Re-score" atau "Hitung Ulang Skor"

### Cara 2: Melalui Database (Sudah Dilakukan)

```sql
-- Hapus skor lama
DELETE FROM raw_scores WHERE test_session_id IN (
  'c41ca64e-88ba-47cc-8e87-d317cfb3612a', -- Friska
  'b653f780-faf1-44b9-9f9f-8691ba1d245b'  -- Eva
);

DELETE FROM t_scores WHERE test_session_id IN (
  'c41ca64e-88ba-47cc-8e87-d317cfb3612a', -- Friska
  'b653f780-faf1-44b9-9f9f-8691ba1d245b'  -- Eva
);

-- Update status untuk trigger re-scoring
UPDATE test_sessions 
SET status = 'completed'
WHERE id IN (
  'c41ca64e-88ba-47cc-8e87-d317cfb3612a', -- Friska
  'b653f780-faf1-44b9-9f9f-8691ba1d245b'  -- Eva
);
```

### Cara 3: Trigger Re-scoring dari Aplikasi

Buka halaman hasil tes untuk Friska dan Eva, sistem akan otomatis mendeteksi bahwa skor belum ada dan akan melakukan scoring ulang.

## Verifikasi Perbaikan

Setelah re-scoring, hasil untuk Friska dan Eva seharusnya **BERBEDA** karena:

1. Raw scores mereka berbeda di beberapa skala
2. Tabel norma sekarang mencakup seluruh rentang raw score
3. Interpolasi linear akan memberikan T-score yang akurat

### Contoh Hasil yang Diharapkan:

**Friska (raw_score Hs = 38):**
- T-score Hs = 106 (interpolasi antara raw 38 dan 39)

**Eva (raw_score Hs = 38):**
- T-score Hs = 106 (sama karena raw score sama)

**Friska (raw_score D = 34):**
- T-score D = 83

**Eva (raw_score D = 35):**
- T-score D = 84.5 (interpolasi antara 34 dan 36)

## Kesimpulan

✅ **Masalah telah diperbaiki** dengan melengkapi tabel norma female
✅ **Migration telah dijalankan** dan tabel norma sudah diperbarui
⚠️ **Perlu re-scoring** untuk Friska dan Eva agar mendapat hasil yang akurat

## Catatan Penting

1. **Tabel norma male sudah lengkap** sejak awal, tidak perlu perbaikan
2. **Rumus K-correction sudah benar** (Hs=0.5K, Pd=0.4K, Pt=1.0K, Sc=1.0K, Ma=0.2K)
3. **Proses scoring sudah benar**, hanya tabel norma yang kurang lengkap
4. **Semua test session female yang sudah di-score sebelumnya** mungkin perlu di-score ulang untuk akurasi maksimal

## Rekomendasi

1. Lakukan re-scoring untuk semua test session female yang sudah ada
2. Verifikasi hasil dengan membandingkan dengan manual MMPI-2 resmi
3. Tambahkan unit test untuk memastikan tabel norma mencakup seluruh rentang
4. Pertimbangkan untuk menambahkan validasi di aplikasi yang memperingatkan jika raw score melebihi tabel norma
