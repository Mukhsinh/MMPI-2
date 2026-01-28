/**
 * Property-Based Tests untuk Error Handling
 * Feature: mmpi-2-system
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  ErrorCode,
  ErrorMessages,
  AppError,
  createErrorResponse,
  handleSupabaseError,
  isAppError,
} from '../../utils/errors';

describe('Error Handling Properties', () => {
  /**
   * Property 85: Error messages are in Indonesian
   * Validates: Requirements 20.5
   * 
   * For any error code, the error message should be in Indonesian language
   */
  it('Property 85: All error messages are in Indonesian', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        (errorCode) => {
          const message = ErrorMessages[errorCode];
          
          // Check that message exists
          expect(message).toBeDefined();
          expect(message).not.toBe('');
          
          // Check that message doesn't contain common English error phrases
          const englishPhrases = [
            'error',
            'failed',
            'invalid',
            'unauthorized',
            'forbidden',
            'not found',
            'expired',
            'duplicate',
            'required',
            'missing',
          ];
          
          const lowerMessage = message.toLowerCase();
          
          // Message should not start with common English error words
          const startsWithEnglish = englishPhrases.some(phrase => 
            lowerMessage.startsWith(phrase)
          );
          
          expect(startsWithEnglish).toBe(false);
          
          // Check for Indonesian words/patterns
          const indonesianPatterns = [
            'tidak',
            'gagal',
            'salah',
            'sudah',
            'belum',
            'harus',
            'dapat',
            'telah',
            'wajib',
            'silakan',
            'anda',
            'data',
            'sistem',
          ];
          
          const hasIndonesianPattern = indonesianPatterns.some(pattern =>
            lowerMessage.includes(pattern)
          );
          
          // At least one Indonesian pattern should be present
          expect(hasIndonesianPattern).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: AppError creates proper error response
   * 
   * For any error code and message, AppError should create a proper error response
   */
  it('Property: AppError creates proper error response', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.option(fc.dictionary(fc.string(), fc.anything()), { nil: undefined }),
        (errorCode, customMessage, details) => {
          const error = new AppError(errorCode, customMessage, details);
          
          expect(error.code).toBe(errorCode);
          expect(error.message).toBe(customMessage);
          expect(error.details).toEqual(details);
          expect(error.timestamp).toBeDefined();
          expect(new Date(error.timestamp).getTime()).not.toBeNaN();
          
          const json = error.toJSON();
          expect(json.code).toBe(errorCode);
          expect(json.message).toBe(customMessage);
          expect(json.details).toEqual(details);
          expect(json.timestamp).toBe(error.timestamp);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: AppError uses default message when not provided
   * 
   * For any error code without custom message, AppError should use the default Indonesian message
   */
  it('Property: AppError uses default Indonesian message when not provided', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        (errorCode) => {
          const error = new AppError(errorCode);
          
          expect(error.message).toBe(ErrorMessages[errorCode]);
          expect(error.code).toBe(errorCode);
          
          // Verify it's in Indonesian
          const message = error.message.toLowerCase();
          const englishPhrases = ['error', 'failed', 'invalid'];
          const startsWithEnglish = englishPhrases.some(phrase => 
            message.startsWith(phrase)
          );
          
          expect(startsWithEnglish).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: createErrorResponse creates valid error response
   * 
   * For any error code, createErrorResponse should create a valid error response object
   */
  it('Property: createErrorResponse creates valid error response', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        fc.option(fc.string({ minLength: 1, maxLength: 200 }), { nil: undefined }),
        fc.option(fc.dictionary(fc.string(), fc.anything()), { nil: undefined }),
        fc.option(fc.string(), { nil: undefined }),
        (errorCode, customMessage, details, path) => {
          const response = createErrorResponse(errorCode, customMessage, details, path);
          
          expect(response.code).toBe(errorCode);
          expect(response.message).toBeDefined();
          expect(response.timestamp).toBeDefined();
          expect(new Date(response.timestamp).getTime()).not.toBeNaN();
          
          if (customMessage) {
            expect(response.message).toBe(customMessage);
          } else {
            expect(response.message).toBe(ErrorMessages[errorCode]);
          }
          
          if (details) {
            expect(response.details).toEqual(details);
          }
          
          if (path) {
            expect(response.path).toBe(path);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: isAppError correctly identifies AppError instances
   * 
   * For any AppError instance, isAppError should return true
   * For any non-AppError instance, isAppError should return false
   */
  it('Property: isAppError correctly identifies AppError instances', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        fc.string(),
        (errorCode, message) => {
          const appError = new AppError(errorCode, message);
          const regularError = new Error(message);
          const notAnError = { message, code: errorCode };
          
          expect(isAppError(appError)).toBe(true);
          expect(isAppError(regularError)).toBe(false);
          expect(isAppError(notAnError)).toBe(false);
          expect(isAppError(null)).toBe(false);
          expect(isAppError(undefined)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: handleSupabaseError returns AppError with Indonesian message
   * 
   * For any Supabase error, handleSupabaseError should return an AppError with Indonesian message
   */
  it('Property: handleSupabaseError returns AppError with Indonesian message', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('PGRST116', '23505', '23503', 'JWT_ERROR', 'UNKNOWN'),
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorCode, errorMessage) => {
          const supabaseError = {
            code: errorCode,
            message: errorMessage,
          };
          
          const appError = handleSupabaseError(supabaseError);
          
          expect(isAppError(appError)).toBe(true);
          expect(appError.code).toBeDefined();
          expect(appError.message).toBeDefined();
          
          // Verify message is in Indonesian
          const message = appError.message.toLowerCase();
          const englishPhrases = ['error', 'failed', 'invalid'];
          const startsWithEnglish = englishPhrases.some(phrase => 
            message.startsWith(phrase)
          );
          
          expect(startsWithEnglish).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property: All error codes have Indonesian messages
   * 
   * For every error code defined, there should be a corresponding Indonesian message
   */
  it('Property: All error codes have Indonesian messages', () => {
    const allErrorCodes = Object.values(ErrorCode);
    
    allErrorCodes.forEach((errorCode) => {
      const message = ErrorMessages[errorCode];
      
      expect(message).toBeDefined();
      expect(message).not.toBe('');
      expect(typeof message).toBe('string');
      
      // Check it's in Indonesian (not starting with common English error words)
      const lowerMessage = message.toLowerCase();
      const englishStarters = ['error:', 'failed:', 'invalid:', 'unauthorized:', 'forbidden:'];
      const startsWithEnglish = englishStarters.some(starter => 
        lowerMessage.startsWith(starter)
      );
      
      expect(startsWithEnglish).toBe(false);
    });
  });

  /**
   * Property: Error timestamps are valid ISO strings
   * 
   * For any error, the timestamp should be a valid ISO 8601 string
   */
  it('Property: Error timestamps are valid ISO strings', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.values(ErrorCode)),
        (errorCode) => {
          const error = new AppError(errorCode);
          
          expect(error.timestamp).toBeDefined();
          
          // Should be valid ISO string
          const date = new Date(error.timestamp);
          expect(date.getTime()).not.toBeNaN();
          expect(date.toISOString()).toBe(error.timestamp);
          
          // Should be recent (within last second)
          const now = Date.now();
          const errorTime = date.getTime();
          expect(now - errorTime).toBeLessThan(1000);
        }
      ),
      { numRuns: 100 }
    );
  });
});
