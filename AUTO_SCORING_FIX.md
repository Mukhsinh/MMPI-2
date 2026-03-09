# Perbaikan Auto-Scoring untuk Hasil Klinis

## Tanggal: 9 Maret 2026

## Masalah

Setelah perbaikan tabel norma (migration 020), skor untuk Friska dan Eva dihapus dari database. Ketika user membuka halaman hasil klinis, muncul error:

```
"Skor belum dihitung untuk sesi tes ini"
```

## Solusi

### 1. Modifikasi ClinicalResultsPage.tsx

Menambahkan logika auto-scoring ketika skor tidak ditemukan:

**Perubahan:**
- Import fungsi `scoreTest` dari `scoring.service.ts`
- Tambah state `isScoring` untuk tracking proses scoring
- Modifikasi fungsi `loadTestData()` untuk:
  - Deteksi ketika skor tidak ada (rawScores atau tScores null)
  - Cek status test session adalah 'completed'
  - Otomatis panggil `scoreTest()` untuk menghitung skor
  - Reload data setelah scoring berhasil
- Update loading indicator untuk menampilkan "Menghitung skor..." saat scoring

**Alur Kerja:**
1. User membuka halaman hasil klinis
2. Sistem coba load raw_scores dan t_scores
3. Jika tidak ditemukan DAN status = 'completed':
   - Tampilkan "Menghitung skor..."
   - Panggil `scoreTest(sessionId)`
   - Setelah berhasil, reload data
   - Tampilkan hasil
4. Jika ditemukan, langsung tampilkan hasil

### 2. Script Manual Re-scoring (Backup)

Dibuat script `rescore-test-sessions.ts` untuk re-scoring manual jika diperlukan:

**Cara Menggunakan:**
```bash
# Install dependencies jika belum
npm install

# Jalankan script
npx tsx rescore-test-sessions.ts
```

**Fitur Script:**
- Re-score untuk Friska dan Eva
- Hapus skor lama jika ada
- Hitung skor baru dengan tabel norma yang sudah diperbaiki
- Tampilkan hasil scoring (raw scores dan T-scores)

## Hasil yang Diharapkan

Setelah perbaikan ini:

1. ✅ User membuka halaman hasil klinis untuk Friska/Eva
2. ✅ Sistem otomatis mendeteksi skor belum ada
3. ✅ Sistem otomatis menghitung skor dengan tabel norma baru
4. ✅ Hasil ditampilkan dengan T-scores yang BERBEDA untuk Friska dan Eva
5. ✅ Tidak perlu intervensi manual dari admin

## Verifikasi

Untuk memverifikasi perbaikan berhasil:

1. Buka halaman hasil klinis untuk Friska
2. Tunggu proses auto-scoring (beberapa detik)
3. Periksa T-scores yang ditampilkan
4. Buka halaman hasil klinis untuk Eva
5. Bandingkan T-scores dengan Friska
6. **T-scores harus BERBEDA** di skala yang raw scores-nya berbeda

### Contoh Perbandingan:

| Skala | Friska Raw | Eva Raw | Friska T-Score | Eva T-Score |
|-------|------------|---------|----------------|-------------|
| D     | 34         | 35      | ~83            | ~84.5       |
| Pt    | 38         | 32      | ~106           | ~95         |
| Sc    | 33         | 27      | ~98            | ~88         |

## File yang Dimodifikasi

1. `src/pages/assessments/ClinicalResultsPage.tsx` - Auto-scoring logic
2. `rescore-test-sessions.ts` - Manual re-scoring script (baru)
3. `AUTO_SCORING_FIX.md` - Dokumentasi ini (baru)

## Catatan

- Auto-scoring hanya berjalan jika status test session = 'completed'
- Jika scoring gagal, error akan ditampilkan ke user
- Script manual dapat digunakan untuk batch re-scoring jika diperlukan
- Tabel norma sudah lengkap (migration 020), tidak perlu perbaikan lagi
