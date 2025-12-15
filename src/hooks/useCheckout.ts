import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorService } from '@/services/error.service';

interface UseCheckoutReturn {
  redirectToCheckout: (priceId: string, successUrl?: string, cancelUrl?: string) => Promise<void>;
  loading: boolean;
  error: Error | null;
}

export function useCheckout(): UseCheckoutReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const redirectToCheckout = async (
    priceId: string,
    successUrl?: string,
    cancelUrl?: string
  ) => {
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

      // Call Edge Function to create checkout session
      const response = await fetch(`${supabaseUrl}/functions/v1/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({
          priceId,
          successUrl: successUrl || `${window.location.origin}/dashboard?checkout=success`,
          cancelUrl: cancelUrl || `${window.location.origin}/register?checkout=canceled`,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const { url } = await response.json();

      // Redirect to Stripe Checkout using the session URL
      window.location.href = url;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      errorService.handle(error, 'Checkout');
    } finally {
      setLoading(false);
    }
  };

  return { redirectToCheckout, loading, error };
}

