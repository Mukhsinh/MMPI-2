import { supabase } from '../lib/supabase';

export interface TokenValidationResult {
  valid: boolean;
  participant?: {
    id: string;
    name: string;
    test_status: 'pending' | 'in_progress' | 'completed';
  };
  redirectTo?: string;
  error?: string;
}

/**
 * Validate token and determine where to redirect
 * Returns validation result with redirect path
 */
export async function validateTokenAndGetRedirect(token: string): Promise<TokenValidationResult> {
  try {
    if (!token || !token.trim()) {
      return {
        valid: false,
        error: 'Token tidak boleh kosong'
      };
    }

    // Find participant by token
    const { data: participants, error: participantError } = await supabase
      .from('participants')
      .select('id, name, test_status, test_mode')
      .eq('test_token', token.trim());
    
    const participant = participants && participants.length > 0 ? participants[0] : null;

    if (participantError || !participant) {
      return {
        valid: false,
        error: 'Token tidak valid atau tidak ditemukan'
      };
    }

    // Validate test_mode - only 'online' mode can access portal
    if (participant.test_mode === 'ljk') {
      return {
        valid: false,
        error: 'Token ini hanya untuk tes LJK (offline). Silakan hubungi administrator untuk mengerjakan tes secara offline.'
      };
    }

    // Determine redirect based on test status
    let redirectTo = '/portal';

    // If test is pending or in progress, can go to test page
    if (participant.test_status === 'pending' || participant.test_status === 'in_progress') {
      // Default to portal, but they can navigate to test from there
      redirectTo = '/portal';
    } else if (participant.test_status === 'completed') {
      // If completed, only show portal (no test access)
      redirectTo = '/portal';
    }

    return {
      valid: true,
      participant: {
        id: participant.id,
        name: participant.name,
        test_status: (participant.test_status || 'pending') as 'pending' | 'in_progress' | 'completed'
      },
      redirectTo: `${redirectTo}?token=${token.trim()}`
    };
  } catch (error) {
    console.error('Error validating token:', error);
    return {
      valid: false,
      error: 'Terjadi kesalahan saat memvalidasi token'
    };
  }
}

/**
 * Check if token is valid (simple check)
 */
export async function isTokenValid(token: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('participants')
      .select('id')
      .eq('test_token', token.trim());

    return !error && !!data && data.length > 0;
  } catch (error) {
    console.error('Error checking token validity:', error);
    return false;
  }
}

/**
 * Submit contact/support request
 */
export async function submitContactRequest(data: {
  name: string;
  email: string;
  message: string;
  token?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // In a real implementation, this would:
    // 1. Store in a support_requests table
    // 2. Send email notification to support team
    // 3. Create a ticket in support system
    
    // For now, we'll just log it
    console.log('Contact request submitted:', data);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    return { success: true };
  } catch (error) {
    console.error('Error submitting contact request:', error);
    return {
      success: false,
      error: 'Gagal mengirim pesan. Silakan coba lagi.'
    };
  }
}
