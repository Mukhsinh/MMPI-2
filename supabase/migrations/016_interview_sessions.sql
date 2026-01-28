-- Tabel untuk jadwal wawancara klinis
CREATE TABLE IF NOT EXISTS interview_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
  duration INTEGER, -- durasi dalam detik
  clinical_notes TEXT,
  diagnostic_checklist JSONB DEFAULT '{}',
  video_recording_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

-- Index untuk performa
CREATE INDEX idx_interview_sessions_participant ON interview_sessions(participant_id);
CREATE INDEX idx_interview_sessions_doctor ON interview_sessions(doctor_id);
CREATE INDEX idx_interview_sessions_date ON interview_sessions(scheduled_date);
CREATE INDEX idx_interview_sessions_status ON interview_sessions(status);

-- Trigger untuk updated_at
CREATE TRIGGER update_interview_sessions_updated_at
  BEFORE UPDATE ON interview_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;

-- Dokter dapat melihat semua jadwal mereka
CREATE POLICY "Dokter dapat melihat jadwal wawancara mereka"
  ON interview_sessions
  FOR SELECT
  USING (
    doctor_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'super_admin')
    )
  );

-- Peserta dapat melihat jadwal mereka sendiri
CREATE POLICY "Peserta dapat melihat jadwal wawancara mereka"
  ON interview_sessions
  FOR SELECT
  USING (
    participant_id IN (
      SELECT id FROM participants WHERE user_id = auth.uid()
    )
  );

-- Dokter dan admin dapat membuat jadwal
CREATE POLICY "Dokter dan admin dapat membuat jadwal wawancara"
  ON interview_sessions
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('psychiatrist', 'admin', 'super_admin')
    )
  );

-- Dokter dapat update jadwal mereka
CREATE POLICY "Dokter dapat update jadwal wawancara mereka"
  ON interview_sessions
  FOR UPDATE
  USING (
    doctor_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'super_admin')
    )
  );

-- Admin dapat menghapus jadwal
CREATE POLICY "Admin dapat menghapus jadwal wawancara"
  ON interview_sessions
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'super_admin')
    )
  );

-- Tabel untuk notifikasi wawancara
CREATE TABLE IF NOT EXISTS interview_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('email', 'whatsapp', 'sms')),
  recipient_type TEXT NOT NULL CHECK (recipient_type IN ('participant', 'doctor')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  sent_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_interview_notifications_session ON interview_notifications(interview_session_id);
CREATE INDEX idx_interview_notifications_status ON interview_notifications(status);

-- RLS
ALTER TABLE interview_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users dapat melihat notifikasi mereka"
  ON interview_notifications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM interview_sessions
      WHERE interview_sessions.id = interview_notifications.interview_session_id
      AND (
        interview_sessions.doctor_id = auth.uid()
        OR interview_sessions.participant_id IN (
          SELECT id FROM participants WHERE user_id = auth.uid()
        )
      )
    )
  );

-- Function untuk mengirim notifikasi otomatis
CREATE OR REPLACE FUNCTION send_interview_notifications()
RETURNS TRIGGER AS $$
BEGIN
  -- Kirim notifikasi ke peserta
  INSERT INTO interview_notifications (
    interview_session_id,
    notification_type,
    recipient_type,
    status
  ) VALUES
    (NEW.id, 'email', 'participant', 'pending'),
    (NEW.id, 'whatsapp', 'participant', 'pending');
  
  -- Kirim notifikasi ke dokter
  INSERT INTO interview_notifications (
    interview_session_id,
    notification_type,
    recipient_type,
    status
  ) VALUES
    (NEW.id, 'email', 'doctor', 'pending');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger untuk notifikasi otomatis saat jadwal dibuat
CREATE TRIGGER trigger_send_interview_notifications
  AFTER INSERT ON interview_sessions
  FOR EACH ROW
  EXECUTE FUNCTION send_interview_notifications();

-- Audit log untuk interview sessions
CREATE TRIGGER audit_interview_sessions
  AFTER INSERT OR UPDATE OR DELETE ON interview_sessions
  FOR EACH ROW
  EXECUTE FUNCTION log_audit_event();

COMMENT ON TABLE interview_sessions IS 'Tabel untuk menyimpan jadwal wawancara klinis antara dokter dan peserta';
COMMENT ON TABLE interview_notifications IS 'Tabel untuk tracking notifikasi wawancara';
