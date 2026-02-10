-- Create app_settings table
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_name TEXT NOT NULL DEFAULT 'MMPI-2 Klinis',
  institution_name TEXT,
  institution_address TEXT,
  responsible_doctor TEXT,
  footer_text TEXT DEFAULT 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.',
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO app_settings (app_name, institution_name, institution_address, responsible_doctor, footer_text)
VALUES (
  'MMPI-2 Klinis',
  'Portal Asesmen Nasional',
  '',
  '',
  'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.'
) ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Admin can read and update
CREATE POLICY "Admin can manage app settings"
  ON app_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Policy: All authenticated users can read
CREATE POLICY "All users can read app settings"
  ON app_settings
  FOR SELECT
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for logos if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('public', 'public', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for logos
CREATE POLICY "Admin can upload logos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'public' 
    AND (storage.foldername(name))[1] = 'logos'
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Everyone can view logos"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'public' AND (storage.foldername(name))[1] = 'logos');
