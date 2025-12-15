import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorService } from '@/services/error.service';

interface UseBillingPortalReturn {
  redirectToPortal: () => Promise<void>;
  loading: boolean;
  error: Error | null;
}

export function useBillingPortal(): UseBillingPortalReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const redirectToPortal = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get current session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error('Not authenticated');
      }

      // Get Supabase URL and anon key for Edge Function call
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      // Call Edge Function to create portal session
      const response = await fetch(`${supabaseUrl}/functions/v1/create-portal-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
          apikey: supabaseAnonKey,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create portal session');
      }

      const { url } = await response.json();

      if (!url) {
        throw new Error('No portal URL returned');
      }

      // Redirect to Stripe Customer Portal
      window.location.href = url;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      errorService.handle(error, 'Billing Portal');
    } finally {
      setLoading(false);
    }
  };

  return { redirectToPortal, loading, error };
}

