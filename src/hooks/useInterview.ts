import { useState, useEffect, useCallback } from 'react';
import { interviewService } from '../services/interview.service';
import type { InterviewSession, CreateInterviewSessionInput, UpdateInterviewSessionInput } from '../services/interview.service';

export function useInterview() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getDoctorSchedule = useCallback(async (doctorId: string, date?: string) => {
    setLoading(true);
    setError(null);
    try {
      const sessions = await interviewService.getDoctorSchedule(doctorId, date);
      return sessions;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getParticipantSchedule = useCallback(async (participantId: string) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.getParticipantSchedule(participantId);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createSession = useCallback(async (input: CreateInterviewSessionInput) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.createSession(input);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSession = useCallback(async (sessionId: string, input: UpdateInterviewSessionInput) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.updateSession(sessionId, input);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const startSession = useCallback(async (sessionId: string) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.startSession(sessionId);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const endSession = useCallback(async (
    sessionId: string,
    notes: string,
    duration: number,
    checklist?: Record<string, boolean>
  ) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.endSession(sessionId, notes, duration, checklist);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelSession = useCallback(async (sessionId: string) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.cancelSession(sessionId);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getSessionDetail = useCallback(async (sessionId: string) => {
    setLoading(true);
    setError(null);
    try {
      const session = await interviewService.getSessionDetail(sessionId);
      return session;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getDoctorStatistics = useCallback(async (
    doctorId: string,
    startDate?: string,
    endDate?: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const stats = await interviewService.getDoctorStatistics(doctorId, startDate, endDate);
      return stats;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getParticipantHistory = useCallback(async (participantId: string) => {
    setLoading(true);
    setError(null);
    try {
      const history = await interviewService.getParticipantHistory(participantId);
      return history;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAvailableSlots = useCallback(async (
    doctorId: string,
    date: string,
    slotDuration?: number
  ) => {
    setLoading(true);
    setError(null);
    try {
      const slots = await interviewService.getAvailableSlots(doctorId, date, slotDuration);
      return slots;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getDoctorSchedule,
    getParticipantSchedule,
    createSession,
    updateSession,
    startSession,
    endSession,
    cancelSession,
    getSessionDetail,
    getDoctorStatistics,
    getParticipantHistory,
    getAvailableSlots,
    canJoinSession: interviewService.canJoinSession
  };
}

export function useDoctorSchedule(doctorId: string, date?: string) {
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await interviewService.getDoctorSchedule(doctorId, date);
      setSessions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [doctorId, date]);

  useEffect(() => {
    if (doctorId) {
      loadSessions();
    }
  }, [doctorId, date, loadSessions]);

  return {
    sessions,
    loading,
    error,
    reload: loadSessions
  };
}

export function useParticipantSchedule(participantId: string) {
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    if (!participantId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await interviewService.getParticipantSchedule(participantId);
      setSession(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [participantId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const canJoin = session
    ? interviewService.canJoinSession(session.scheduled_date, session.scheduled_time)
    : false;

  return {
    session,
    loading,
    error,
    canJoin,
    reload: loadSession
  };
}
