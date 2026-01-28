/**
 * Validation utilities untuk test data
 * Requirements: 19.1, 19.5, 20.3
 */

// Reusable validator functions
export const validators = {
    required: (message = 'Field ini wajib diisi') => (value: string) => {
        return value && value.trim() ? undefined : message;
    },

    email: (message = 'Email tidak valid') => (value: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) ? undefined : message;
    },

    minLength: (min: number, message?: string) => (value: string) => {
        return value.length >= min 
            ? undefined 
            : message || `Minimal ${min} karakter`;
    },

    maxLength: (max: number, message?: string) => (value: string) => {
        return value.length <= max 
            ? undefined 
            : message || `Maksimal ${max} karakter`;
    },

    pattern: (regex: RegExp, message = 'Format tidak valid') => (value: string) => {
        return regex.test(value) ? undefined : message;
    },

    phone: (message = 'Nomor telepon tidak valid') => (value: string) => {
        const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/;
        return phoneRegex.test(value.replace(/\s/g, '')) ? undefined : message;
    },

    number: (message = 'Harus berupa angka') => (value: string) => {
        return !isNaN(Number(value)) ? undefined : message;
    },

    min: (min: number, message?: string) => (value: string) => {
        const num = Number(value);
        return num >= min 
            ? undefined 
            : message || `Minimal ${min}`;
    },

    max: (max: number, message?: string) => (value: string) => {
        const num = Number(value);
        return num <= max 
            ? undefined 
            : message || `Maksimal ${max}`;
    },

    date: (message = 'Tanggal tidak valid') => (value: string) => {
        const date = new Date(value);
        return !isNaN(date.getTime()) ? undefined : message;
    },

    pastDate: (message = 'Tanggal harus di masa lalu') => (value: string) => {
        const date = new Date(value);
        return date < new Date() ? undefined : message;
    },

    futureDate: (message = 'Tanggal harus di masa depan') => (value: string) => {
        const date = new Date(value);
        return date > new Date() ? undefined : message;
    },

    url: (message = 'URL tidak valid') => (value: string) => {
        try {
            new URL(value);
            return undefined;
        } catch {
            return message;
        }
    },

    // Compose multiple validators
    compose: (...validators: Array<(value: string) => string | undefined>) => (value: string) => {
        for (const validator of validators) {
            const error = validator(value);
            if (error) return error;
        }
        return undefined;
    },
};

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  details?: any;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Validasi test answer data
 * Memastikan format dan kelengkapan data jawaban tes
 */
export function validateTestData(data: any): ValidationResult {
  const errors: ValidationError[] = [];

  // Validasi struktur dasar
  if (!data) {
    errors.push({
      code: 'VAL_2001',
      message: 'Data tes tidak boleh kosong',
    });
    return { valid: false, errors };
  }

  // Validasi participant_id
  if (!data.participant_id) {
    errors.push({
      code: 'VAL_2001',
      message: 'ID peserta harus diisi',
      field: 'participant_id',
    });
  } else if (typeof data.participant_id !== 'string') {
    errors.push({
      code: 'VAL_2002',
      message: 'ID peserta harus berupa string',
      field: 'participant_id',
    });
  }

  // Validasi answers array
  if (!data.answers) {
    errors.push({
      code: 'VAL_2001',
      message: 'Data jawaban harus diisi',
      field: 'answers',
    });
    return { valid: false, errors };
  }

  if (!Array.isArray(data.answers)) {
    errors.push({
      code: 'VAL_2002',
      message: 'Data jawaban harus berupa array',
      field: 'answers',
    });
    return { valid: false, errors };
  }

  // Validasi jumlah jawaban
  if (data.answers.length !== 567) {
    errors.push({
      code: 'VAL_2003',
      message: `Jumlah jawaban harus 567, ditemukan ${data.answers.length}`,
      field: 'answers',
      details: { expected: 567, actual: data.answers.length },
    });
  }

  // Validasi setiap jawaban
  const questionNumbers = new Set<number>();
  data.answers.forEach((answer: any, index: number) => {
    // Validasi question_number
    if (answer.question_number === undefined || answer.question_number === null) {
      errors.push({
        code: 'VAL_2001',
        message: `Nomor soal harus diisi pada jawaban index ${index}`,
        field: `answers[${index}].question_number`,
      });
    } else if (typeof answer.question_number !== 'number') {
      errors.push({
        code: 'VAL_2002',
        message: `Nomor soal harus berupa angka pada jawaban index ${index}`,
        field: `answers[${index}].question_number`,
      });
    } else if (answer.question_number < 1 || answer.question_number > 567) {
      errors.push({
        code: 'VAL_2003',
        message: `Nomor soal harus antara 1-567, ditemukan ${answer.question_number} pada index ${index}`,
        field: `answers[${index}].question_number`,
        details: { min: 1, max: 567, actual: answer.question_number },
      });
    } else {
      // Check for duplicate question numbers
      if (questionNumbers.has(answer.question_number)) {
        errors.push({
          code: 'VAL_2004',
          message: `Nomor soal ${answer.question_number} duplikat pada index ${index}`,
          field: `answers[${index}].question_number`,
        });
      }
      questionNumbers.add(answer.question_number);
    }

    // Validasi answer (boolean)
    if (answer.answer === undefined || answer.answer === null) {
      errors.push({
        code: 'VAL_2001',
        message: `Jawaban harus diisi pada soal nomor ${answer.question_number}`,
        field: `answers[${index}].answer`,
      });
    } else if (typeof answer.answer !== 'boolean') {
      errors.push({
        code: 'VAL_2002',
        message: `Jawaban harus berupa boolean (true/false) pada soal nomor ${answer.question_number}`,
        field: `answers[${index}].answer`,
      });
    }

    // Validasi answered_at (optional tapi harus valid jika ada)
    if (answer.answered_at) {
      if (typeof answer.answered_at !== 'string') {
        errors.push({
          code: 'VAL_2002',
          message: `Timestamp jawaban harus berupa string ISO 8601 pada soal nomor ${answer.question_number}`,
          field: `answers[${index}].answered_at`,
        });
      } else {
        const date = new Date(answer.answered_at);
        if (isNaN(date.getTime())) {
          errors.push({
            code: 'VAL_2002',
            message: `Timestamp jawaban tidak valid pada soal nomor ${answer.question_number}`,
            field: `answers[${index}].answered_at`,
          });
        }
      }
    }
  });

  // Validasi kelengkapan nomor soal (1-567 semua harus ada)
  if (errors.length === 0 && questionNumbers.size === 567) {
    for (let i = 1; i <= 567; i++) {
      if (!questionNumbers.has(i)) {
        errors.push({
          code: 'VAL_2001',
          message: `Soal nomor ${i} belum dijawab`,
          field: 'answers',
          details: { missing_question: i },
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validasi partial test data (untuk auto-save)
 * Lebih permisif karena test masih dalam progress
 */
export function validatePartialTestData(data: any): ValidationResult {
  const errors: ValidationError[] = [];

  if (!data) {
    errors.push({
      code: 'VAL_2001',
      message: 'Data tes tidak boleh kosong',
    });
    return { valid: false, errors };
  }

  if (!data.participant_id || typeof data.participant_id !== 'string') {
    errors.push({
      code: 'VAL_2001',
      message: 'ID peserta harus diisi dan berupa string',
      field: 'participant_id',
    });
  }

  if (!data.answers || !Array.isArray(data.answers)) {
    errors.push({
      code: 'VAL_2002',
      message: 'Data jawaban harus berupa array',
      field: 'answers',
    });
    return { valid: false, errors };
  }

  // Validasi setiap jawaban yang ada (tidak perlu lengkap)
  data.answers.forEach((answer: any, index: number) => {
    if (typeof answer.question_number !== 'number' || 
        answer.question_number < 1 || 
        answer.question_number > 567) {
      errors.push({
        code: 'VAL_2003',
        message: `Nomor soal tidak valid pada index ${index}`,
        field: `answers[${index}].question_number`,
      });
    }

    if (typeof answer.answer !== 'boolean') {
      errors.push({
        code: 'VAL_2002',
        message: `Jawaban harus berupa boolean pada index ${index}`,
        field: `answers[${index}].answer`,
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Format error messages untuk display ke user
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) {
    return '';
  }

  if (errors.length === 1) {
    return errors[0].message;
  }

  return `Ditemukan ${errors.length} kesalahan:\n` + 
    errors.map((e, i) => `${i + 1}. ${e.message}`).join('\n');
}

/**
 * Batch validation
 * Requirements: 2.1
 */
export function validateBatchData(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.name || data.name.trim().length === 0) {
        errors.push({
            code: 'VAL_3001',
            message: 'Nama batch tidak boleh kosong',
            field: 'name',
        });
    }

    if (!data.start_date) {
        errors.push({
            code: 'VAL_3001',
            message: 'Tanggal mulai tidak boleh kosong',
            field: 'start_date',
        });
    }

    if (!data.end_date) {
        errors.push({
            code: 'VAL_3001',
            message: 'Tanggal akhir tidak boleh kosong',
            field: 'end_date',
        });
    }

    if (data.start_date && data.end_date) {
        const start = new Date(data.start_date);
        const end = new Date(data.end_date);
        if (end < start) {
            errors.push({
                code: 'VAL_3002',
                message: 'Tanggal akhir harus setelah tanggal mulai',
                field: 'end_date',
            });
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Participant validation
 * Requirements: 2.2
 */
export function validateParticipantData(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.name || data.name.trim().length === 0) {
        errors.push({
            code: 'VAL_4001',
            message: 'Nama peserta tidak boleh kosong',
            field: 'name',
        });
    }

    if (!data.gender || !['male', 'female'].includes(data.gender)) {
        errors.push({
            code: 'VAL_4002',
            message: 'Gender harus male atau female',
            field: 'gender',
        });
    }

    if (!data.age || data.age < 1 || data.age > 120) {
        errors.push({
            code: 'VAL_4003',
            message: 'Usia harus antara 1-120 tahun',
            field: 'age',
        });
    }

    if (data.email && !validators.email()(data.email)) {
        errors.push({
            code: 'VAL_4004',
            message: 'Format email tidak valid',
            field: 'email',
        });
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Patient validation
 * Requirements: 6.1
 */
export function validatePatientData(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.name || data.name.trim().length === 0) {
        errors.push({
            code: 'VAL_5001',
            message: 'Nama pasien tidak boleh kosong',
            field: 'name',
        });
    }

    if (!data.date_of_birth) {
        errors.push({
            code: 'VAL_5001',
            message: 'Tanggal lahir tidak boleh kosong',
            field: 'date_of_birth',
        });
    } else {
        const birthDate = new Date(data.date_of_birth);
        if (birthDate > new Date()) {
            errors.push({
                code: 'VAL_5002',
                message: 'Tanggal lahir tidak boleh di masa depan',
                field: 'date_of_birth',
            });
        }
    }

    if (!data.gender || !['male', 'female'].includes(data.gender)) {
        errors.push({
            code: 'VAL_5003',
            message: 'Gender harus male atau female',
            field: 'gender',
        });
    }

    if (data.email && !validators.email()(data.email)) {
        errors.push({
            code: 'VAL_5004',
            message: 'Format email tidak valid',
            field: 'email',
        });
    }

    if (data.phone && !validators.phone()(data.phone)) {
        errors.push({
            code: 'VAL_5005',
            message: 'Format nomor telepon tidak valid',
            field: 'phone',
        });
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
