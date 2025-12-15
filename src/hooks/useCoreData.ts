import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import type {
  User,
  Customer,
  Notification,
  Product,
} from '@/types/generated-types.extended';

/**
 * Core data loader & cache (template-friendly and schema-aware).
 *
 * This hook is the single entry point for loading application data that should
 * be available for an authenticated user. It uses the generated Supabase types
 * so it stays in sync with the current database schema.
 */

// Unified app data structure for the whole app.
// This example exposes the minimal entities defined in the starter schema.
export type AppData = {
  user: User | null;
  customers: Customer[];
  notifications: Notification[];
  products: Product[];
};

/**
 * Minimal data access layer responsible for fetching and shaping `AppData`.
 *
 * Rules:
 * - No React state or hooks here.
 * - Only Supabase queries and pure data shaping.
 */
class DatabaseService {
  static async getAppData(userId: string): Promise<AppData> {
    const [{ data: user, error: userError }] = await Promise.all([
      supabase.from('users').select('*').eq('id', userId).maybeSingle<User>(),
    ]);

    if (userError) {
      throw userError;
    }

    if (!user) {
      // If no user row exists yet, return an empty but fully-typed structure.
      return {
        user: null,
        customers: [],
        notifications: [],
        products: [],
      };
    }

    const [
      { data: customers, error: customersError },
      { data: notifications, error: notificationsError },
      { data: products, error: productsError },
    ] = await Promise.all([
      supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .returns<Customer[]>(),
      supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .returns<Notification[]>(),
      supabase
        .from('products')
        .select('*')
        .eq('user_id', user.id)
        .returns<Product[]>(),
    ]);

    if (customersError) throw customersError;
    if (notificationsError) throw notificationsError;
    if (productsError) throw productsError;

    return {
      user,
      customers: customers ?? [],
      notifications: notifications ?? [],
      products: products ?? [],
    };
  }
}

/**
 * Unified query hook for all core app data.
 *
 * - Query key: `['app-data', userId]` so cache is isolated per authenticated user.
 * - `enabled` option lets you disable the query on certain routes if needed.
 */
export function useCoreData(options?: { enabled?: boolean }) {
  const { user } = useAuth();

  return useQuery<AppData>({
    queryKey: ['app-data', user?.id],
    queryFn: () => DatabaseService.getAppData(user!.id),
    enabled: options?.enabled !== false && !!user?.id,
  });
}

/**
 * Small helper hook to mutate notifications using React Query.
 *
 * This stays close to the data layer:
 * - Performs a simple `update` on the `notifications` table
 * - Keeps the unified `['app-data', userId]` cache in sync
 *
 * You can copy this pattern to create more mutation helpers
 * (e.g. `useCustomerMutations`, `useProductMutations`, etc.).
 */
export const useNotificationMutations = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const update = useMutation({
    mutationFn: async (params: { id: string; updates: Partial<Notification> }) => {
      if (!user?.id) {
        throw new Error('Cannot update notification without an authenticated user.');
      }

      const { error } = await supabase
        .from('notifications')
        .update(params.updates)
        .eq('id', params.id)
        .eq('user_id', user.id);

      if (error) throw error;

      return params;
    },
    onSuccess: ({ id, updates }) => {
      // Keep the unified core data cache in sync after an update.
      queryClient.setQueryData<AppData>(['app-data', user?.id], (current) => {
        if (!current) return current;

        return {
          ...current,
          notifications: current.notifications.map((notification) =>
            notification.id === id ? { ...notification, ...updates } : notification,
          ),
        };
      });
    },
  });

  return { update };
};