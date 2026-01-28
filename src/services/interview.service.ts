import { supabase } from '../lib/supabase';

export interface InterviewSession {
  id: string;
  participant_id: string;
  doctor_id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  duration?: number;
  clinical_notes?: string;
  diagnostic_checklist?: Record<string, boolean>;
  video_recording_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateInterviewSessionInput {
  participant_id: string;
  doctor_id: string;
  scheduled_date: string;
  scheduled_time: string;
  send_notifications?: boolean;
}

export interface UpdateInterviewSessionInput {
  scheduled_date?: string;
  scheduled_time?: string;
  status?: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  clinical_notes?: string;
  diagnostic_checklist?: Record<string, boolean>;
  duration?: number;
}

class InterviewService {
  /**
   * Mendapatkan daftar jadwal wawancara untuk dokter
   */
  async getDoctorSchedule(doctorId: string, date?: string): Promise<InterviewSession[]> {
    let query = supabase
      .from('interview_sessions')
      .select(`
        *,
        participants (
          id,
          full_name,
          token,
          email
        ),
        users!doctor_id (
          id,
          full_name
        )
      `)
      .eq('doctor_id', doctorId)
      .order('scheduled_time', { ascending: true });

    if (date) {
      query = query.eq('scheduled_date', date);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  }

  /**
   * Mendapatkan jadwal wawancara untuk peserta
   */
  async getParticipantSchedule(participantId: string): Promise<InterviewSession | null> {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select(`
        *,
        users!doctor_id (
          id,
          full_name,
          email
        )
      `)
      .eq('participant_id', participantId)
      .in('status', ['scheduled', 'ongoing'])
      .order('scheduled_date', { ascending: true })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  /**
   * Membuat jadwal wawancara baru
   */
  async createSession(input: CreateInterviewSessionInput): Promise<InterviewSession> {
    const { data, error } = await supabase
      .from('interview_sessions')
      .insert({
        participant_id: input.participant_id,
        doctor_id: input.doctor_id,
        scheduled_date: input.scheduled_date,
        scheduled_time: input.scheduled_time,
        status: 'scheduled'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update jadwal wawancara
   */
  async updateSession(
    sessionId: string,
    input: UpdateInterviewSessionInput
  ): Promise<InterviewSession> {
    const { data, error } = await supabase
      .from('interview_sessions')
      .update(input)
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Memulai sesi wawancara
   */
  async startSession(sessionId: string): Promise<InterviewSession> {
    return this.updateSession(sessionId, { status: 'ongoing' });
  }

  /**
   * Mengakhiri sesi wawancara
   */
  async endSession(
    sessionId: string,
    notes: string,
    duration: number,
    checklist?: Record<string, boolean>
  ): Promise<InterviewSession> {
    return this.updateSession(sessionId, {
      status: 'completed',
      clinical_notes: notes,
      duration,
      diagnostic_checklist: checklist
    });
  }

  /**
   * Membatalkan jadwal wawancara
   */
  async cancelSession(sessionId: string): Promise<InterviewSession> {
    return this.updateSession(sessionId, { status: 'cancelled' });
  }

  /**
   * Mendapatkan detail sesi wawancara
   */
  async getSessionDetail(sessionId: string): Promise<InterviewSession> {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select(`
        *,
        participants (
          id,
          full_name,
          token,
          email,
          date_of_birth,
          gender
        ),
        users!doctor_id (
          id,
          full_name,
          email
        )
      `)
      .eq('id', sessionId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Cek apakah peserta bisa join (5 menit sebelum jadwal)
   */
  canJoinSession(scheduledDate: string, scheduledTime: string): boolean {
    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    const now = new Date();
    const diffMinutes = (scheduledDateTime.getTime() - now.getTime()) / (1000 * 60);
    
    // Bisa join 5 menit sebelum sampai 30 menit setelah jadwal
    return diffMinutes <= 5 && diffMinutes >= -30;
  }

  /**
   * Mendapatkan statistik wawancara untuk dokter
   */
  async getDoctorStatistics(doctorId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('interview_sessions')
      .select('status, duration')
      .eq('doctor_id', doctorId);

    if (startDate) {
      query = query.gte('scheduled_date', startDate);
    }
    if (endDate) {
      query = query.lte('scheduled_date', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    const stats = {
      total: data.length,
      completed: data.filter(s => s.status === 'completed').length,
      scheduled: data.filter(s => s.status === 'scheduled').length,
      ongoing: data.filter(s => s.status === 'ongoing').length,
      cancelled: data.filter(s => s.status === 'cancelled').length,
      averageDuration: 0
    };

    const completedSessions = data.filter(s => s.status === 'completed' && s.duration);
    if (completedSessions.length > 0) {
      const totalDuration = completedSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
      stats.averageDuration = Math.round(totalDuration / completedSessions.length);
    }

    return stats;
  }

  /**
   * Mendapatkan riwayat wawancara peserta
   */
  async getParticipantHistory(participantId: string): Promise<InterviewSession[]> {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select(`
        *,
        users!doctor_id (
          id,
          full_name
        )
      `)
      .eq('participant_id', participantId)
      .order('scheduled_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Cari slot waktu yang tersedia untuk dokter
   */
  async getAvailableSlots(
    doctorId: string,
    date: string,
    slotDuration: number = 45
  ): Promise<string[]> {
    // Ambil jadwal yang sudah ada
    const { data: existingSessions, error } = await supabase
      .from('interview_sessions')
      .select('scheduled_time')
      .eq('doctor_id', doctorId)
      .eq('scheduled_date', date)
      .neq('status', 'cancelled');

    if (error) throw error;

    // Generate slot waktu dari 08:00 - 17:00
    const slots: string[] = [];
    const startHour = 8;
    const endHour = 17;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        // Cek apakah slot sudah terpakai
        const isBooked = existingSessions?.some(session => {
          const sessionTime = session.scheduled_time.substring(0, 5);
          return sessionTime === timeStr;
        });

        if (!isBooked) {
          slots.push(timeStr);
        }
      }
    }

    return slots;
  }
}

export const interviewService = new InterviewService();
