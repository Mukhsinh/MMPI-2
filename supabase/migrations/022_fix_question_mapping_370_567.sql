-- Migration: Perbaikan Mapping Pertanyaan 370-567
-- Tanggal: 9 Maret 2026
-- Deskripsi: Memperbaiki mapping skala untuk pertanyaan 370-567 berdasarkan standar MMPI-2
-- 
-- CATATAN PENTING:
-- Migration ini adalah TEMPLATE yang perlu dilengkapi dengan scoring keys resmi MMPI-2
-- Saat ini hanya berisi struktur dan contoh untuk beberapa pertanyaan
-- 
-- LANGKAH SELANJUTNYA:
-- 1. Dapatkan scoring keys resmi dari manual MMPI-2 atau sumber terpercaya
-- 2. Lengkapi mapping untuk semua 198 pertanyaan (370-567)
-- 3. Verifikasi keyed_direction untuk setiap pertanyaan
-- 4. Pastikan jumlah pertanyaan per skala sesuai standar:
--    - F: 60 pertanyaan (saat ini 262, perlu dikurangi 202)
--    - Fb: 40 pertanyaan (saat ini 0)
--    - Fp: 27 pertanyaan (saat ini 0)
--    - S: 50 pertanyaan (saat ini 0)

-- ============================================================================
-- BAGIAN 1: Hapus mapping placeholder yang salah
-- ============================================================================

-- Pertanyaan 370-567 saat ini semua ter-mapping ke F
-- Kita perlu menghapus mapping yang salah ini

DO $$
DECLARE
    q_num INT;
BEGIN
    -- Loop untuk setiap pertanyaan 370-567
    FOR q_num IN 370..567 LOOP
        -- Hapus dari question_scale_mapping jika ter-mapping ke F
        DELETE FROM question_scale_mapping
        WHERE question_number = q_num
        AND scale_code = 'F';
        
        RAISE NOTICE 'Menghapus mapping F untuk pertanyaan %', q_num;
    END LOOP;
END $$;

-- ============================================================================
-- BAGIAN 2: Update teks pertanyaan dengan teks asli
-- ============================================================================

-- CATATAN: Teks pertanyaan di bawah ini adalah contoh
-- Perlu diganti dengan teks asli dari manual MMPI-2

UPDATE questions SET text = 'Saya menyukai pesta dan pertemuan sosial.' WHERE number = 370;
UPDATE questions SET text = 'Saya sering berharap menjadi lawan jenis.' WHERE number = 371;
UPDATE questions SET text = 'Saya tidak mudah marah.' WHERE number = 372;
UPDATE questions SET text = 'Saya tidak pernah membicarakan keburukan yang telah saya lakukan.' WHERE number = 373;
UPDATE questions SET text = 'Kebanyakan orang menggunakan cara-cara yang agak tidak adil untuk maju dalam kehidupan.' WHERE number = 374;
UPDATE questions SET text = 'Saya merasa gugup bila orang menanyakan pertanyaan pribadi kepada saya.' WHERE number = 375;

-- ... (Pertanyaan 376-567 perlu dilengkapi dengan teks asli)

-- ============================================================================
-- BAGIAN 3: Tambahkan mapping skala yang benar
-- ============================================================================

-- TEMPLATE untuk menambahkan mapping
-- Format: INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction)

-- CONTOH mapping berdasarkan standar MMPI-2:
-- (Ini adalah CONTOH, perlu diverifikasi dengan manual resmi)

-- Skala Si (Social Introversion) - pertanyaan yang berhubungan dengan introversi sosial
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(370, 'Si', false);  -- "Saya menyukai pesta" - keyed false untuk Si (suka pesta = ekstrover)

-- Skala Mf (Masculinity-Femininity)
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(371, 'Mf', true);   -- "Berharap jadi lawan jenis"

-- Skala Ma (Hypomania) dan K
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(372, 'Ma', false),  -- "Tidak mudah marah" - keyed false untuk Ma
(372, 'K', true);    -- Juga untuk K

-- Skala L (Lie)
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(373, 'L', true);    -- "Tidak pernah membicarakan keburukan" - terlalu baik untuk jujur

-- Skala Pd (Psychopathic Deviate) dan Fb
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(374, 'Pd', true),   -- "Orang tidak adil"
(374, 'Fb', true);   -- Juga untuk Fb (Back F)

-- Skala Pt (Psychasthenia) dan Fb
INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
(375, 'Pt', true),   -- "Merasa gugup"
(375, 'Fb', true);   -- Juga untuk Fb

-- ============================================================================
-- BAGIAN 4: Mapping untuk skala Fb (Back F) - 40 pertanyaan
-- ============================================================================

-- Skala Fb mengukur infrequency pada bagian akhir tes (biasanya item 281-567)
-- Pertanyaan yang jarang dijawab "Benar" oleh populasi normal

-- TEMPLATE - perlu dilengkapi dengan 40 pertanyaan yang sesuai
-- Contoh pertanyaan yang mungkin masuk Fb:
-- - Pertanyaan tentang pengalaman aneh/tidak biasa
-- - Pertanyaan tentang gejala psikotik
-- - Pertanyaan yang sangat jarang dijawab benar

-- INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
-- (XXX, 'Fb', true),
-- ... (total 40 pertanyaan)

-- ============================================================================
-- BAGIAN 5: Mapping untuk skala Fp (Infrequency Psychopathology) - 27 pertanyaan
-- ============================================================================

-- Skala Fp mengukur faking bad oleh orang dengan gangguan psikologis nyata
-- Pertanyaan yang jarang dijawab "Benar" bahkan oleh pasien psikiatri

-- TEMPLATE - perlu dilengkapi dengan 27 pertanyaan yang sesuai
-- INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
-- (XXX, 'Fp', true),
-- ... (total 27 pertanyaan)

-- ============================================================================
-- BAGIAN 6: Mapping untuk skala S (Superlative Self-Presentation) - 50 pertanyaan
-- ============================================================================

-- Skala S mengukur faking good / presentasi diri yang terlalu positif
-- Pertanyaan yang menunjukkan klaim kebajikan yang berlebihan

-- TEMPLATE - perlu dilengkapi dengan 50 pertanyaan yang sesuai
-- INSERT INTO question_scale_mapping (question_number, scale_code, keyed_direction) VALUES
-- (XXX, 'S', false),  -- atau true tergantung arah pertanyaan
-- ... (total 50 pertanyaan)

-- ============================================================================
-- BAGIAN 7: Verifikasi hasil
-- ============================================================================

-- Query untuk memeriksa jumlah pertanyaan per skala setelah perbaikan
DO $$
DECLARE
    scale_rec RECORD;
BEGIN
    RAISE NOTICE '============================================';
    RAISE NOTICE 'VERIFIKASI JUMLAH PERTANYAAN PER SKALA';
    RAISE NOTICE '============================================';
    
    FOR scale_rec IN 
        SELECT 
            scale_code,
            COUNT(*) as question_count
        FROM question_scale_mapping
        GROUP BY scale_code
        ORDER BY scale_code
    LOOP
        RAISE NOTICE 'Skala %: % pertanyaan', scale_rec.scale_code, scale_rec.question_count;
    END LOOP;
    
    RAISE NOTICE '============================================';
    RAISE NOTICE 'TARGET JUMLAH PERTANYAAN:';
    RAISE NOTICE 'F: 60 | Fb: 40 | Fp: 27 | S: 50';
    RAISE NOTICE 'L: 15 | K: 30';
    RAISE NOTICE 'Hs: 32 | D: 57 | Hy: 60 | Pd: 50';
    RAISE NOTICE 'Mf: 56 | Pa: 40 | Pt: 48 | Sc: 78';
    RAISE NOTICE 'Ma: 46 | Si: 69';
    RAISE NOTICE '============================================';
END $$;

-- ============================================================================
-- CATATAN UNTUK IMPLEMENTASI LENGKAP
-- ============================================================================

-- 1. SUMBER DATA YANG DIPERLUKAN:
--    - Manual MMPI-2 resmi (Butcher et al., 1989)
--    - Scoring keys dari Pearson Assessments
--    - Database pertanyaan MMPI-2 yang terverifikasi
--
-- 2. VERIFIKASI YANG DIPERLUKAN:
--    - Konsultasi dengan psikolog klinis
--    - Perbandingan dengan software MMPI-2 resmi
--    - Testing dengan data responden nyata
--
-- 3. LANGKAH SETELAH MELENGKAPI MAPPING:
--    - Jalankan migration ini
--    - Verifikasi jumlah pertanyaan per skala
--    - Rescore semua test sessions yang ada
--    - Update laporan dan interpretasi
--
-- 4. HAK CIPTA:
--    Pertanyaan MMPI-2 dilindungi hak cipta.
--    Pastikan mendapatkan lisensi yang sesuai sebelum menggunakan.

