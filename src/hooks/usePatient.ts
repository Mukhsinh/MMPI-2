import { useState, useEffect } from 'react';
import {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  linkTestToPatient,
  getPatientTestSessions,
  getPatientClinicalNotes,
  addClinicalNote,
  type Patient,
  type CreatePatientData,
  type UpdatePatientData,
  type PatientSearchParams,
} from '../services/patient.service';

export function usePatients(searchParams?: PatientSearchParams) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPatients(searchParams);
      setPatients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [JSON.stringify(searchParams)]);

  return { patients, loading, error, refetch: fetchPatients };
}

export function usePatient(patientId: string | undefined) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatient = async () => {
    if (!patientId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getPatientById(patientId);
      setPatient(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat patient');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [patientId]);

  return { patient, loading, error, refetch: fetchPatient };
}

export function usePatientTestSessions(patientId: string | undefined) {
  const [testSessions, setTestSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTestSessions = async () => {
    if (!patientId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getPatientTestSessions(patientId);
      setTestSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat test sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestSessions();
  }, [patientId]);

  return { testSessions, loading, error, refetch: fetchTestSessions };
}

export function usePatientClinicalNotes(patientId: string | undefined) {
  const [clinicalNotes, setClinicalNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClinicalNotes = async () => {
    if (!patientId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getPatientClinicalNotes(patientId);
      setClinicalNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat clinical notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinicalNotes();
  }, [patientId]);

  return { clinicalNotes, loading, error, refetch: fetchClinicalNotes };
}

export function usePatientActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: CreatePatientData) => {
    try {
      setLoading(true);
      setError(null);
      const patient = await createPatient(data);
      return patient;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal membuat patient';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const update = async (patientId: string, data: UpdatePatientData) => {
    try {
      setLoading(true);
      setError(null);
      const patient = await updatePatient(patientId, data);
      return patient;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengupdate patient';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const linkTest = async (testSessionId: string, patientId: string) => {
    try {
      setLoading(true);
      setError(null);
      await linkTestToPatient(testSessionId, patientId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menghubungkan test';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addNote = async (patientId: string, noteText: string, testSessionId?: string) => {
    try {
      setLoading(true);
      setError(null);
      await addClinicalNote(patientId, noteText, testSessionId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menambahkan note';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return { create, update, linkTest, addNote, loading, error };
}
