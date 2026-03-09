# Status Task 30: Perbaikan Mapping Soal MMPI-2 (Pertanyaan 370-567)

## Tanggal: 9 Maret 2026

---

## 📋 RINGKASAN STATUS

### ✅ Yang Sudah Dikerjakan

1. **Analisis File Excel**
   - File `MMPI-2-Software Skoring.xlsx` berisi data responden spesifik, bukan master scoring keys
   - Struktur file: Sheet Jawaban berisi jawaban responden (1-567), bukan template scoring

2. **Verifikasi Mapping Existing**
   - File `question_mappings.json` berisi mapping untuk pertanyaan 1-369 (LENGKAP)
   - Pertanyaan 370-567: semua memiliki `scales: []` (KOSONG)
   - Total: 198 pertanyaan tanpa mapping

3. **Pembuatan Migration Template**
   - File: `supabase/migrations/022_fix_question_mapping_370_567.sql`
   - Berisi struktur lengkap untuk perbaikan
   - Sudah include contoh mapping untuk beberapa pertanyaan
   - Sudah include query verifikasi

4. **Pembuatan Script Helper**
   - `generate_migration_from_mapping.py`: untuk generate SQL dari mapping yang ada
   - `analyze_excel_detailed.py`: untuk analisis struktur Excel
   - `extract_mapping_370_567_final.py`: untuk ekstraksi dari Excel

---

## ❌ Masalah Utama

### Tidak Ada Sumber Data Scoring Keys

**File yang tersedia:**
- ✗ `MMPI-2-Software Skoring.xlsx` - berisi data responden, bukan scoring keys
- ✗ `PEMAHAMAN SKALA MMPI-2.doc` - file corrupt/tidak bisa dibaca
- ✗ `BUKU SOAL MMPI-2 Versi Word.docx` - kemungkinan hanya berisi teks pertanyaan

**Yang dibutuhkan:**
- ✓ Master scoring keys yang menunjukkan pertanyaan mana masuk ke skala mana
- ✓ Keyed direction (true/false) untuk setiap pertanyaan
- ✓ Mapping untuk skala Fb, Fp, S yang saat ini kosong

---

## 🎯 DAMPAK MASALAH

### Skala yang Terpengaruh

| Skala | Saat Ini | Seharusnya | Dampak |
|-------|----------|------------|--------|
| **F** | 262 | 60 | ❌ Terlalu banyak (202 placeholder) |
| **Fb** | 0 | 40 | ❌ Tidak bisa deteksi faking bad di akhir tes |
| **Fp** | 27 | 27 | ❌ Tidak bisa deteksi psikopat faking bad |
| **S** | 0 | 50 | ❌ Tidak bisa deteksi faking good |

### Konsekuensi Klinis

1. **Validitas Profil Tidak Lengkap**
   - Tidak bisa mendeteksi faking good/bad dengan akurat
   - Skala F terlalu sensitif (262 vs 60 pertanyaan)
   - Profil yang seharusnya invalid tidak terdeteksi

2. **Scoring Tidak Akurat**
   - K-correction mungkin tidak optimal
   - T-scores untuk skala validity tidak reliable
   - Interpretasi hasil bisa menyesatkan

3. **Tidak Bisa Digunakan untuk Keperluan Legal**
   - Sistem tidak memenuhi standar MMPI-2 lengkap
   - Tidak bisa digunakan untuk assessment forensik
   - Perlu disclaimer untuk penggunaan klinis

---

## 💡 SOLUSI YANG TERSEDIA

### Opsi 1: Dapatkan Scoring Keys Resmi (RECOMMENDED)

**Sumber:**
1. **Pearson Assessments** (penerbit resmi MMPI-2)
   - Website: https://www.pearsonassessments.com/
   - Kontak: Customer Support
   - Lisensi: Perlu membeli lisensi resmi

2. **Manual MMPI-2** (Butcher et al., 1989)
   - Buku: "MMPI-2: Manual for administration and scoring"
   - Berisi: Scoring keys lengkap untuk semua 567 pertanyaan
   - Tersedia: Perpustakaan universitas, toko buku akademik

3. **Konsultasi Psikolog Klinis**
   - Psikolog yang memiliki akses ke manual MMPI-2
   - Bisa membantu verifikasi mapping
   - Asosiasi: HIMPSI (Himpunan Psikologi Indonesia)

**Estimasi Waktu:** 1-2 minggu (jika scoring keys tersedia)

**Estimasi Biaya:**
- Lisensi MMPI-2: Rp 5-10 juta (tergantung paket)
- Manual MMPI-2: Rp 1-2 juta
- Konsultasi psikolog: Rp 500rb - 1 juta per sesi

### Opsi 2: Gunakan Database Terverifikasi

**Sumber:**
1. **Database Akademik**
   - Penelitian yang sudah dipublikasi
   - Dataset MMPI-2 yang terverifikasi
   - Perlu izin penggunaan

2. **Software MMPI-2 Existing**
   - Reverse engineering (TIDAK DIREKOMENDASIKAN - melanggar hak cipta)
   - Perbandingan hasil untuk verifikasi

**Estimasi Waktu:** 2-4 minggu

**Risiko:** Masalah hak cipta, akurasi data

### Opsi 3: Implementasi Bertahap

**Fase 1: Perbaikan Minimal (1 minggu)**
- Perbaiki skala F: kurangi dari 262 ke 60 pertanyaan
- Identifikasi 40 pertanyaan untuk Fb (dari 370-567)
- Identifikasi 27 pertanyaan untuk Fp (dari 370-567)
- Identifikasi 50 pertanyaan untuk S (dari 370-567)

**Fase 2: Verifikasi dan Testing (2 minggu)**
- Test dengan data responden nyata
- Bandingkan dengan software MMPI-2 resmi
- Konsultasi dengan psikolog klinis
- Koreksi jika ada perbedaan

**Fase 3: Finalisasi (1 minggu)**
- Dokumentasi lengkap
- Update semua laporan
- Rescore test sessions yang ada

**Total Estimasi:** 4 minggu

---

## 📝 FILE YANG SUDAH DIBUAT

### 1. Migration SQL
**File:** `supabase/migrations/022_fix_question_mapping_370_567.sql`

**Isi:**
- Template lengkap untuk perbaikan mapping
- Contoh INSERT statements
- Query verifikasi
- Dokumentasi lengkap

**Status:** ✓ Siap digunakan, perlu dilengkapi dengan data scoring keys

### 2. Script Helper
**File:** `generate_migration_from_mapping.py`

**Fungsi:**
- Generate SQL INSERT dari mapping yang ada
- Analisis distribusi skala
- Perbandingan dengan target standar

**Status:** ✓ Siap digunakan

### 3. Script Analisis
**File:** `analyze_excel_detailed.py`

**Fungsi:**
- Analisis struktur Excel
- Identifikasi pola data
- Ekstraksi informasi

**Status:** ✓ Sudah dijalankan, konfirmasi file Excel berisi data responden

---

## 🚀 LANGKAH SELANJUTNYA

### Prioritas TINGGI (Harus Segera)

1. **Dapatkan Scoring Keys Resmi**
   - [ ] Hubungi Pearson Assessments untuk lisensi
   - [ ] Atau dapatkan manual MMPI-2 dari perpustakaan/toko buku
   - [ ] Atau konsultasi dengan psikolog klinis yang memiliki akses

2. **Lengkapi Migration 022**
   - [ ] Tambahkan mapping untuk 198 pertanyaan (370-567)
   - [ ] Verifikasi keyed_direction untuk setiap pertanyaan
   - [ ] Pastikan distribusi skala sesuai standar

3. **Testing dan Verifikasi**
   - [ ] Jalankan migration di development database
   - [ ] Verifikasi jumlah pertanyaan per skala
   - [ ] Test dengan data responden sample

### Prioritas SEDANG (Penting)

4. **Rescore Test Sessions**
   - [ ] Buat script untuk rescore semua test sessions
   - [ ] Jalankan rescoring dengan mapping yang sudah diperbaiki
   - [ ] Verifikasi hasil scoring baru

5. **Update Dokumentasi**
   - [ ] Update laporan verifikasi
   - [ ] Dokumentasi sumber mapping
   - [ ] Panduan interpretasi

### Prioritas RENDAH (Nice to Have)

6. **Optimasi**
   - [ ] Cache tabel norma
   - [ ] Optimasi query
   - [ ] Monitor performa

---

## ⚠️ CATATAN PENTING

### Hak Cipta
Pertanyaan MMPI-2 dilindungi hak cipta oleh University of Minnesota dan Pearson Assessments. Penggunaan tanpa lisensi melanggar hukum.

### Validitas Klinis
Untuk penggunaan klinis, sistem harus divalidasi oleh psikolog klinis yang berpengalaman dengan MMPI-2.

### Keperluan Legal
Untuk keperluan forensik atau legal, sistem harus memiliki validitas lengkap termasuk semua skala validity.

### Disclaimer Sementara
Sampai mapping lengkap tersedia, sistem harus diberi disclaimer:
- "Sistem ini masih dalam pengembangan"
- "Mapping untuk pertanyaan 370-567 belum lengkap"
- "Hasil scoring untuk skala validity mungkin tidak akurat"
- "Tidak direkomendasikan untuk keperluan legal/forensik"

---

## 📞 KONTAK DAN SUMBER DAYA

### Penerbit MMPI-2
- **Pearson Assessments**
- Website: https://www.pearsonassessments.com/
- Email: Customer Support
- Phone: (Cek website untuk nomor lokal)

### Asosiasi Profesional
- **HIMPSI** (Himpunan Psikologi Indonesia)
- Website: https://himpsi.or.id/
- Bisa membantu kontak dengan psikolog klinis

### Sumber Akademik
- **Perpustakaan Universitas** dengan program psikologi
- **Toko Buku Akademik** (Gramedia, Togamas, dll)
- **Database Penelitian** (Google Scholar, ResearchGate)

---

## 📊 METRIK KEBERHASILAN

### Kriteria Selesai Task 30

- [x] Task 30.1: Ekstrak data dari Excel ✓ (Selesai - konfirmasi tidak ada scoring keys)
- [ ] Task 30.2: Buat migration SQL (Template sudah ada, perlu dilengkapi)
- [ ] Task 30.3: Verifikasi jumlah soal per skala
- [ ] Task 30.4: Write property tests
- [ ] Task 30.5: Rescore existing test sessions

### Target Akhir

| Skala | Target | Status |
|-------|--------|--------|
| F | 60 | ⏳ Pending scoring keys |
| Fb | 40 | ⏳ Pending scoring keys |
| Fp | 27 | ⏳ Pending scoring keys |
| S | 50 | ⏳ Pending scoring keys |
| L | 15 | ✓ Sudah benar |
| K | 30 | ✓ Sudah benar |
| Clinical | Sesuai standar | ⚠️ Perlu verifikasi minor |

---

**Status:** 🔴 BLOCKED - Menunggu scoring keys resmi  
**Progress:** 20% (Analisis dan template selesai, data belum lengkap)  
**Next Action:** Dapatkan scoring keys dari sumber resmi  
**Estimasi Selesai:** 2-4 minggu setelah scoring keys tersedia

