-- Migration: Help Center Tables
-- Description: Create tables for help center functionality including articles, categories, and contact submissions

-- Help Article Categories
CREATE TABLE help_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Help Articles
CREATE TABLE help_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES help_categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  tags TEXT[],
  view_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Help Article Views (for tracking)
CREATE TABLE help_article_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES help_articles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact Submissions
CREATE TABLE help_contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed')),
  response TEXT,
  responded_by UUID REFERENCES auth.users(id),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_help_articles_category ON help_articles(category_id);
CREATE INDEX idx_help_articles_slug ON help_articles(slug);
CREATE INDEX idx_help_articles_published ON help_articles(is_published);
CREATE INDEX idx_help_article_views_article ON help_article_views(article_id);
CREATE INDEX idx_help_article_views_user ON help_article_views(user_id);
CREATE INDEX idx_help_contact_submissions_status ON help_contact_submissions(status);
CREATE INDEX idx_help_contact_submissions_user ON help_contact_submissions(user_id);

-- Full text search index for articles
CREATE INDEX idx_help_articles_search ON help_articles USING gin(to_tsvector('indonesian', title || ' ' || content));

-- Enable RLS
ALTER TABLE help_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_article_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_contact_submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for help_categories
-- Everyone can view categories
CREATE POLICY "Anyone can view help categories" ON help_categories
  FOR SELECT USING (true);

-- Only admins can manage categories
CREATE POLICY "Admins can manage help categories" ON help_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for help_articles
-- Everyone can view published articles
CREATE POLICY "Anyone can view published help articles" ON help_articles
  FOR SELECT USING (is_published = true);

-- Admins can view all articles
CREATE POLICY "Admins can view all help articles" ON help_articles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can manage articles
CREATE POLICY "Admins can manage help articles" ON help_articles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for help_article_views
-- Users can view their own views
CREATE POLICY "Users can view own article views" ON help_article_views
  FOR SELECT USING (user_id = auth.uid());

-- Anyone can insert views (for tracking)
CREATE POLICY "Anyone can insert article views" ON help_article_views
  FOR INSERT WITH CHECK (true);

-- Admins can view all views
CREATE POLICY "Admins can view all article views" ON help_article_views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for help_contact_submissions
-- Users can view their own submissions
CREATE POLICY "Users can view own contact submissions" ON help_contact_submissions
  FOR SELECT USING (user_id = auth.uid() OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Anyone can insert contact submissions
CREATE POLICY "Anyone can insert contact submissions" ON help_contact_submissions
  FOR INSERT WITH CHECK (true);

-- Admins can view and manage all submissions
CREATE POLICY "Admins can manage contact submissions" ON help_contact_submissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Function to increment view count
CREATE OR REPLACE FUNCTION increment_article_view_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE help_articles
  SET view_count = view_count + 1
  WHERE id = NEW.article_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to increment view count
CREATE TRIGGER trigger_increment_article_view_count
AFTER INSERT ON help_article_views
FOR EACH ROW
EXECUTE FUNCTION increment_article_view_count();

-- Seed initial help categories
INSERT INTO help_categories (name, description, icon, display_order) VALUES
  ('Memulai', 'Panduan untuk memulai menggunakan sistem MMPI-2', 'BookOpen', 1),
  ('Manajemen Batch', 'Cara membuat dan mengelola batch pengujian', 'Users', 2),
  ('Administrasi Tes', 'Panduan untuk mengadministrasikan tes MMPI-2', 'ClipboardList', 3),
  ('Pemrosesan OMR', 'Cara memproses lembar jawaban fisik', 'Scan', 4),
  ('Manajemen Pasien', 'Mengelola data pasien dan riwayat klinis', 'UserCheck', 5),
  ('Laporan Klinis', 'Membuat dan mengelola laporan klinis', 'FileText', 6),
  ('Pengaturan Sistem', 'Konfigurasi dan pengaturan sistem', 'Settings', 7),
  ('Troubleshooting', 'Solusi untuk masalah umum', 'AlertCircle', 8);

-- Seed initial help articles
INSERT INTO help_articles (category_id, title, slug, content, summary, tags, display_order) VALUES
  (
    (SELECT id FROM help_categories WHERE name = 'Memulai'),
    'Pengenalan Sistem MMPI-2',
    'pengenalan-sistem-mmpi-2',
    E'# Pengenalan Sistem MMPI-2\n\n## Apa itu MMPI-2?\n\nMinnesota Multiphasic Personality Inventory-2 (MMPI-2) adalah tes psikodiagnostik yang digunakan untuk menilai kepribadian dan psikopatologi.\n\n## Fitur Utama Sistem\n\n1. **Administrasi Tes Online**: Peserta dapat mengerjakan tes secara online dengan token unik\n2. **Pemrosesan OMR**: Mendukung scanning lembar jawaban fisik\n3. **Scoring Otomatis**: Menghitung raw scores dan T-scores secara otomatis\n4. **Visualisasi Psychogram**: Menampilkan profil kepribadian dalam bentuk grafik\n5. **Laporan Klinis**: Menghasilkan laporan profesional dalam format PDF\n\n## Role Pengguna\n\n- **Admin**: Mengelola pengguna dan konfigurasi sistem\n- **Psikiater**: Mengelola pasien, mereview hasil tes, dan membuat laporan\n- **Operator**: Membuat batch, mengelola peserta, dan memproses OMR\n- **Peserta**: Mengerjakan tes online',
    'Pengenalan lengkap tentang sistem MMPI-2 dan fitur-fiturnya',
    ARRAY['pengenalan', 'mmpi-2', 'fitur'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Memulai'),
    'Login dan Navigasi',
    'login-dan-navigasi',
    E'# Login dan Navigasi\n\n## Cara Login\n\n1. Buka halaman login sistem\n2. Masukkan email dan password Anda\n3. Klik tombol "Masuk"\n4. Anda akan diarahkan ke dashboard sesuai role Anda\n\n## Navigasi Sistem\n\nSistem menggunakan sidebar untuk navigasi utama:\n\n- **Dashboard**: Halaman utama dengan statistik dan informasi penting\n- **Batch**: Manajemen batch pengujian (untuk Operator dan Admin)\n- **Pasien**: Manajemen data pasien (untuk Psikiater dan Admin)\n- **Laporan**: Pembuatan dan manajemen laporan klinis (untuk Psikiater)\n- **Pengaturan**: Konfigurasi sistem (untuk Admin)\n\n## Logout\n\nUntuk keluar dari sistem, klik ikon profil di pojok kanan atas dan pilih "Keluar".',
    'Panduan login dan navigasi dasar sistem',
    ARRAY['login', 'navigasi', 'dashboard'],
    2
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Manajemen Batch'),
    'Membuat Batch Baru',
    'membuat-batch-baru',
    E'# Membuat Batch Baru\n\n## Langkah-langkah\n\n1. Buka menu **Batch** di sidebar\n2. Klik tombol **"Buat Batch Baru"**\n3. Isi form dengan informasi berikut:\n   - **Nama Batch**: Nama identifikasi batch (contoh: "Batch Mahasiswa 2024")\n   - **Deskripsi**: Penjelasan singkat tentang batch\n   - **Tanggal Mulai**: Tanggal batch dimulai\n   - **Tanggal Selesai**: Tanggal batch berakhir\n4. Klik **"Simpan"**\n\n## Tips\n\n- Gunakan nama batch yang deskriptif untuk memudahkan identifikasi\n- Pastikan tanggal selesai lebih besar dari tanggal mulai\n- Batch akan otomatis ditutup setelah tanggal selesai tercapai',
    'Cara membuat batch pengujian baru',
    ARRAY['batch', 'membuat', 'operator'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Manajemen Batch'),
    'Menambahkan Peserta ke Batch',
    'menambahkan-peserta-ke-batch',
    E'# Menambahkan Peserta ke Batch\n\n## Langkah-langkah\n\n1. Buka detail batch yang ingin ditambahkan peserta\n2. Klik tab **"Peserta"**\n3. Klik tombol **"Tambah Peserta"**\n4. Isi informasi peserta:\n   - **Nama Lengkap**\n   - **Email** (opsional)\n   - **Jenis Kelamin**\n   - **Usia**\n5. Klik **"Simpan"**\n\n## Token Tes\n\nSetiap peserta akan mendapatkan token unik untuk mengakses tes. Token ini dapat:\n- Dilihat di daftar peserta\n- Diekspor ke CSV/Excel\n- Dikirim via email (jika email peserta diisi)\n\n## Import Peserta\n\nAnda juga dapat mengimport banyak peserta sekaligus menggunakan file CSV dengan format:\n```\nNama,Email,Jenis Kelamin,Usia\nJohn Doe,john@example.com,male,25\nJane Smith,jane@example.com,female,30\n```',
    'Cara menambahkan peserta ke dalam batch',
    ARRAY['batch', 'peserta', 'token'],
    2
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Administrasi Tes'),
    'Mengerjakan Tes Online',
    'mengerjakan-tes-online',
    E'# Mengerjakan Tes Online\n\n## Untuk Peserta\n\n1. Buka link tes yang diberikan operator\n2. Masukkan **token tes** Anda\n3. Baca instruksi dengan seksama\n4. Mulai mengerjakan 567 pertanyaan\n5. Jawab setiap pertanyaan dengan **Benar** atau **Salah**\n6. Sistem akan menyimpan jawaban Anda secara otomatis\n7. Anda dapat menutup browser dan melanjutkan nanti\n8. Setelah selesai, klik **"Submit Tes"**\n\n## Tips Mengerjakan Tes\n\n- Jawab dengan jujur sesuai kondisi Anda\n- Tidak ada jawaban benar atau salah\n- Jangan terlalu lama memikirkan satu pertanyaan\n- Progress Anda akan tersimpan otomatis\n- Pastikan semua 567 pertanyaan terjawab sebelum submit',
    'Panduan untuk peserta mengerjakan tes online',
    ARRAY['tes', 'online', 'peserta', 'token'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Pemrosesan OMR'),
    'Upload dan Proses Scan OMR',
    'upload-dan-proses-scan-omr',
    E'# Upload dan Proses Scan OMR\n\n## Persiapan\n\n1. Pastikan LJK sudah di-scan dengan kualitas baik\n2. Format file: JPG, PNG, atau PDF\n3. Resolusi minimal: 300 DPI\n4. Pastikan tidak ada lipatan atau noda pada scan\n\n## Langkah Upload\n\n1. Buka menu **Batch** → pilih batch\n2. Klik tab **"OMR Processing"**\n3. Klik **"Upload Scan"**\n4. Pilih file scan LJK\n5. Sistem akan memproses scan secara otomatis\n\n## Review Manual\n\nJika ada jawaban yang tidak jelas (flagged):\n1. Sistem akan menampilkan pertanyaan yang perlu direview\n2. Lihat gambar scan asli\n3. Koreksi jawaban jika diperlukan\n4. Klik **"Simpan Koreksi"**\n\n## Submit Hasil\n\nSetelah semua jawaban valid:\n1. Klik **"Submit Hasil OMR"**\n2. Sistem akan menghitung skor secara otomatis',
    'Cara memproses lembar jawaban fisik dengan OMR',
    ARRAY['omr', 'scan', 'ljk', 'operator'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Manajemen Pasien'),
    'Membuat Profil Pasien',
    'membuat-profil-pasien',
    E'# Membuat Profil Pasien\n\n## Langkah-langkah\n\n1. Buka menu **Pasien** di sidebar\n2. Klik tombol **"Tambah Pasien"**\n3. Isi informasi pasien:\n   - **Nama Lengkap**\n   - **Tanggal Lahir**\n   - **Jenis Kelamin**\n   - **Email** (opsional)\n   - **Telepon** (opsional)\n   - **Alamat** (opsional)\n   - **Riwayat Medis** (opsional)\n4. Klik **"Simpan"**\n\n## Menghubungkan Tes ke Pasien\n\n1. Buka profil pasien\n2. Klik tab **"Riwayat Tes"**\n3. Klik **"Hubungkan Tes"**\n4. Pilih tes dari daftar tes yang tersedia\n5. Klik **"Hubungkan"**\n\n## Catatan Klinis\n\nAnda dapat menambahkan catatan klinis:\n1. Buka profil pasien\n2. Klik tab **"Catatan Klinis"**\n3. Klik **"Tambah Catatan"**\n4. Tulis catatan Anda\n5. Klik **"Simpan"**',
    'Cara membuat dan mengelola profil pasien',
    ARRAY['pasien', 'profil', 'psikiater'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Laporan Klinis'),
    'Membuat Laporan Klinis',
    'membuat-laporan-klinis',
    E'# Membuat Laporan Klinis\n\n## Langkah-langkah\n\n1. Buka profil pasien\n2. Pilih hasil tes yang ingin dilaporkan\n3. Klik **"Buat Laporan"**\n4. Pilih template laporan:\n   - **Klinis**: Untuk keperluan klinis umum\n   - **Forensik**: Untuk keperluan hukum\n   - **Employment**: Untuk keperluan pekerjaan\n5. Review psychogram dan interpretasi otomatis\n6. Tambahkan interpretasi kustom jika diperlukan\n7. Klik **"Generate PDF"**\n\n## Isi Laporan\n\nLaporan akan berisi:\n- Informasi pasien\n- Tanggal tes\n- Psychogram (grafik profil kepribadian)\n- Validity assessment\n- Interpretasi otomatis berdasarkan elevasi skala\n- Interpretasi kustom dari psikiater\n\n## Publikasi Laporan Legal\n\nUntuk laporan forensik:\n1. Setelah generate PDF, klik **"Publikasikan sebagai Legal Report"**\n2. Laporan akan diberi tanda tangan digital dan timestamp\n3. Kode verifikasi akan digenerate\n4. Laporan tidak dapat diubah setelah dipublikasikan',
    'Cara membuat dan mempublikasikan laporan klinis',
    ARRAY['laporan', 'klinis', 'pdf', 'psikiater'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Troubleshooting'),
    'Masalah Login',
    'masalah-login',
    E'# Masalah Login\n\n## Lupa Password\n\n1. Klik link **"Lupa Password?"** di halaman login\n2. Masukkan email Anda\n3. Cek email untuk link reset password\n4. Klik link dan buat password baru\n\n## Akun Terkunci\n\nJika akun Anda terkunci setelah beberapa kali gagal login:\n- Tunggu 15 menit sebelum mencoba lagi\n- Atau hubungi administrator untuk unlock akun\n\n## Tidak Bisa Akses Fitur Tertentu\n\nPastikan role Anda memiliki akses ke fitur tersebut:\n- **Admin**: Akses penuh\n- **Psikiater**: Pasien, laporan, queue\n- **Operator**: Batch, peserta, OMR\n- **Peserta**: Hanya tes online\n\nJika masih tidak bisa akses, hubungi administrator.',
    'Solusi untuk masalah login dan akses',
    ARRAY['troubleshooting', 'login', 'password'],
    1
  ),
  (
    (SELECT id FROM help_categories WHERE name = 'Troubleshooting'),
    'Masalah Tes Online',
    'masalah-tes-online',
    E'# Masalah Tes Online\n\n## Token Tidak Valid\n\n- Pastikan token diketik dengan benar (case-sensitive)\n- Cek apakah batch sudah ditutup\n- Hubungi operator untuk mendapatkan token baru\n\n## Progress Hilang\n\nJika progress tes Anda hilang:\n- Sistem menyimpan jawaban secara otomatis\n- Login kembali dengan token yang sama\n- Progress Anda akan muncul kembali\n\n## Tidak Bisa Submit Tes\n\nPastikan:\n- Semua 567 pertanyaan sudah dijawab\n- Koneksi internet stabil\n- Browser tidak dalam mode private/incognito\n\n## Tes Terlalu Lambat\n\n- Tutup tab browser lain\n- Cek koneksi internet\n- Gunakan browser modern (Chrome, Firefox, Edge)\n- Clear cache browser',
    'Solusi untuk masalah saat mengerjakan tes online',
    ARRAY['troubleshooting', 'tes', 'online', 'token'],
    2
  );
