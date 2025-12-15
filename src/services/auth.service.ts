import { supabase } from '@/lib/supabase';

/**
 * Auth domain service for Supabase-backed operations.
 *
 * This file keeps all non-UI logic related to the `users` table in one place.
 * Components and hooks should only call these functions instead of talking to
 * Supabase directly. This makes it easy to replace the backend later.
 */
export const authService = {
  /**
   * Create a user profile row in `public.users` after a successful signup.
   *
   * This example uses a direct `insert` instead of a Postgres function so it
   * stays simple and easy to adapt for other SaaS templates.
   */
  async createUserProfile(params: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }): Promise<void> {
    const { error } = await supabase.from('users').insert({
      id: params.userId,
      first_name: params.firstName,
      last_name: params.lastName,
      email: params.email,
      phone: params.phone,
    });

    if (error) {
      throw error;
    }
  },
};

