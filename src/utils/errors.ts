/**
 * Error Handling Utilities
 * Menyediakan format error response, error codes, dan error logging
 */

// Error Codes
export const ErrorCode = {
  // Authentication Errors (1xxx)
  AUTH_INVALID_CREDENTIALS: 'AUTH_1001',
  AUTH_SESSION_EXPIRED: 'AUTH_1002',
  AUTH_UNAUTHORIZED: 'AUTH_1003',
  AUTH_TOKEN_INVALID: 'AUTH_1004',
  
  // Validation Errors (2xxx)
  VALIDATION_REQUIRED_FIELD: 'VAL_2001',
  VALIDATION_INVALID_FORMAT: 'VAL_2002',
  VALIDATION_OUT_OF_RANGE: 'VAL_2003',
  VALIDATION_DUPLICATE: 'VAL_2004',
  
  // Test Errors (3xxx)
  TEST_TOKEN_INVALID: 'TEST_3001',
  TEST_TOKEN_EXPIRED: 'TEST_3002',
  TEST_ALREADY_COMPLETED: 'TEST_3003',
  TEST_INCOMPLETE: 'TEST_3004',
  TEST_NOT_FOUND: 'TEST_3005',
  
  // Batch Errors (4xxx)
  BATCH_NOT_FOUND: 'BATCH_4001',
  BATCH_CLOSED: 'BATCH_4002',
  BATCH_INVALID_DATES: 'BATCH_4003',
  
  // Patient Errors (5xxx)
  PATIENT_NOT_FOUND: 'PATIENT_5001',
  PATIENT_DUPLICATE: 'PATIENT_5002',
  
  // Scoring Errors (6xxx)
  SCORING_FAILED: 'SCORE_6001',
  SCORING_NORM_TABLE_NOT_FOUND: 'SCORE_6002',
  SCORING_INCOMPLETE_DATA: 'SCORE_6003',
  
  // Report Errors (7xxx)
  REPORT_GENERATION_FAILED: 'REPORT_7001',
  REPORT_NOT_FOUND: 'REPORT_7002',
  REPORT_ALREADY_PUBLISHED: 'REPORT_7003',
  
  // OMR Errors (8xxx)
  OMR_PROCESSING_FAILED: 'OMR_8001',
  OMR_INVALID_IMAGE: 'OMR_8002',
  OMR_SCAN_NOT_FOUND: 'OMR_8003',
  
  // Database Errors (9xxx)
  DB_CONNECTION_FAILED: 'DB_9001',
  DB_QUERY_FAILED: 'DB_9002',
  DB_CONSTRAINT_VIOLATION: 'DB_9003',
  
  // General Errors (0xxx)
  UNKNOWN_ERROR: 'ERR_0001',
  NETWORK_ERROR: 'ERR_0002',
  SERVER_ERROR: 'ERR_0003',
  NOT_FOUND: 'ERR_0004',
  FORBIDDEN: 'ERR_0005',
} as const;

export type ErrorCode = typeof ErrorCode[keyof typeof ErrorCode];

// Error Messages dalam Bahasa Indonesia
export const ErrorMessages: Record<ErrorCode, string> = {
  // Authentication
  [ErrorCode.AUTH_INVALID_CREDENTIALS]: 'Email atau kata sandi tidak valid',
  [ErrorCode.AUTH_SESSION_EXPIRED]: 'Sesi Anda telah berakhir. Silakan login kembali',
  [ErrorCode.AUTH_UNAUTHORIZED]: 'Anda tidak memiliki akses ke halaman ini',
  [ErrorCode.AUTH_TOKEN_INVALID]: 'Token autentikasi tidak valid',
  
  // Validation
  [ErrorCode.VALIDATION_REQUIRED_FIELD]: 'Field ini wajib diisi',
  [ErrorCode.VALIDATION_INVALID_FORMAT]: 'Format data tidak valid',
  [ErrorCode.VALIDATION_OUT_OF_RANGE]: 'Nilai di luar rentang yang diizinkan',
  [ErrorCode.VALIDATION_DUPLICATE]: 'Data sudah ada dalam sistem',
  
  // Test
  [ErrorCode.TEST_TOKEN_INVALID]: 'Token tes tidak valid',
  [ErrorCode.TEST_TOKEN_EXPIRED]: 'Token tes telah kadaluarsa',
  [ErrorCode.TEST_ALREADY_COMPLETED]: 'Tes ini sudah diselesaikan',
  [ErrorCode.TEST_INCOMPLETE]: 'Semua pertanyaan harus dijawab sebelum submit',
  [ErrorCode.TEST_NOT_FOUND]: 'Tes tidak ditemukan',
  
  // Batch
  [ErrorCode.BATCH_NOT_FOUND]: 'Batch tidak ditemukan',
  [ErrorCode.BATCH_CLOSED]: 'Batch ini sudah ditutup',
  [ErrorCode.BATCH_INVALID_DATES]: 'Tanggal mulai harus sebelum tanggal selesai',
  
  // Patient
  [ErrorCode.PATIENT_NOT_FOUND]: 'Data pasien tidak ditemukan',
  [ErrorCode.PATIENT_DUPLICATE]: 'Pasien dengan data ini sudah terdaftar',
  
  // Scoring
  [ErrorCode.SCORING_FAILED]: 'Gagal menghitung skor',
  [ErrorCode.SCORING_NORM_TABLE_NOT_FOUND]: 'Tabel norma tidak ditemukan',
  [ErrorCode.SCORING_INCOMPLETE_DATA]: 'Data tes tidak lengkap untuk scoring',
  
  // Report
  [ErrorCode.REPORT_GENERATION_FAILED]: 'Gagal membuat laporan',
  [ErrorCode.REPORT_NOT_FOUND]: 'Laporan tidak ditemukan',
  [ErrorCode.REPORT_ALREADY_PUBLISHED]: 'Laporan sudah dipublikasikan dan tidak dapat diubah',
  
  // OMR
  [ErrorCode.OMR_PROCESSING_FAILED]: 'Gagal memproses scan OMR',
  [ErrorCode.OMR_INVALID_IMAGE]: 'Format atau kualitas gambar tidak valid',
  [ErrorCode.OMR_SCAN_NOT_FOUND]: 'Scan OMR tidak ditemukan',
  
  // Database
  [ErrorCode.DB_CONNECTION_FAILED]: 'Gagal terhubung ke database',
  [ErrorCode.DB_QUERY_FAILED]: 'Gagal menjalankan query database',
  [ErrorCode.DB_CONSTRAINT_VIOLATION]: 'Operasi melanggar constraint database',
  
  // General
  [ErrorCode.UNKNOWN_ERROR]: 'Terjadi kesalahan yang tidak diketahui',
  [ErrorCode.NETWORK_ERROR]: 'Gagal terhubung ke server',
  [ErrorCode.SERVER_ERROR]: 'Terjadi kesalahan pada server',
  [ErrorCode.NOT_FOUND]: 'Data tidak ditemukan',
  [ErrorCode.FORBIDDEN]: 'Akses ditolak',
};

// Error Response Interface
export interface ErrorResponse {
  code: ErrorCode;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
  path?: string;
}

// Custom Error Class
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: Record<string, any>;
  public readonly timestamp: string;
  public readonly path?: string;

  constructor(
    code: ErrorCode,
    message?: string,
    details?: Record<string, any>,
    path?: string
  ) {
    super(message || ErrorMessages[code]);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.path = path;
    
    // Maintain proper stack trace
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, AppError);
    }
  }

  toJSON(): ErrorResponse {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp,
      path: this.path,
    };
  }
}

// Error Logger
export class ErrorLogger {
  private static instance: ErrorLogger;
  private logs: ErrorResponse[] = [];

  private constructor() {}

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger();
    }
    return ErrorLogger.instance;
  }

  log(error: AppError | Error, context?: Record<string, any>): void {
    const errorResponse: ErrorResponse = error instanceof AppError
      ? error.toJSON()
      : {
          code: ErrorCode.UNKNOWN_ERROR,
          message: error.message,
          details: context,
          timestamp: new Date().toISOString(),
        };

    this.logs.push(errorResponse);

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('[Error]', errorResponse);
      if (error.stack) {
        console.error('[Stack]', error.stack);
      }
    }

    // In production, you might want to send to a logging service
    // Example: sendToLoggingService(errorResponse);
  }

  getLogs(): ErrorResponse[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }
}

// Helper function to create error response
export function createErrorResponse(
  code: ErrorCode,
  message?: string,
  details?: Record<string, any>,
  path?: string
): ErrorResponse {
  return {
    code,
    message: message || ErrorMessages[code],
    details,
    timestamp: new Date().toISOString(),
    path,
  };
}

// Helper function to handle Supabase errors
export function handleSupabaseError(error: any, context?: string): AppError {
  // Check for specific Supabase error codes
  if (error.code === 'PGRST116') {
    return new AppError(ErrorCode.NOT_FOUND, 'Data tidak ditemukan');
  }
  
  if (error.code === '23505') {
    return new AppError(ErrorCode.VALIDATION_DUPLICATE, 'Data sudah ada dalam sistem');
  }
  
  if (error.code === '23503') {
    return new AppError(ErrorCode.DB_CONSTRAINT_VIOLATION, 'Operasi melanggar constraint database');
  }
  
  if (error.message?.includes('JWT')) {
    return new AppError(ErrorCode.AUTH_TOKEN_INVALID, 'Token autentikasi tidak valid');
  }
  
  // Default error
  return new AppError(
    ErrorCode.DB_QUERY_FAILED,
    error.message || 'Gagal menjalankan operasi database',
    { context, originalError: error.message }
  );
}

// Helper function to check if error is AppError
export function isAppError(error: any): error is AppError {
  return error instanceof AppError;
}
