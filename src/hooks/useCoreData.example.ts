import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

/**
 * Example: `useCoreData` implementation using 2 tables.
 *
 * This file is a **reference only** to show how you can wire your own `AppData`
 * and Supabase queries. It is safe to delete, copy, or rename.
 *
 * In this example we assume you have two tables:
 * - `products`: main objects owned by the current user
 * - `customers`: related customers for that user
 *
 * IMPORTANT:
 * - Replace the shape of `AppData` with your own entities.
 * - Replace the Supabase queries with your own tables/filters.
 * - Do not import this file in production code unless you adapt it to your schema.
 */

// Example core app data shape using two tables.
// In a real app you should replace `any` with proper types (e.g. generated Supabase types).
export type AppData = {
  products: any[];
  customers: any[];
};

// Example data access layer that fetches `products` and `customers`
// for the currently authenticated user.
class DatabaseService {
  static async getAppData(userId: string): Promise<AppData> {
    const [
      { data: products, error: productsError },
      { data: customers, error: customersError },
    ] = await Promise.all([
      supabase
        .from('products') // Using the example `products` table from the starter schema
        .select('*')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('customers')
        .select('*')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    if (productsError) throw productsError;
    if (customersError) throw customersError;

    return {
      products: products ?? [],
      customers: customers ?? [],
    };
  }
}

/**
 * Example `useCoreData` hook using two tables.
 *
 * Usage:
 *   const { data, isLoading, error } = useCoreDataExample();
 *   if (isLoading) return <Spinner />;
 *   if (error) return <ErrorState />;
 *   return (
 *     <Dashboard
 *       projects={data.projects}
 *       customers={data.customers}
 *     />
 *   );
 *
 * To adapt this pattern:
 * - Copy this file into your project.
 * - Rename `useCoreDataExample` to `useCoreData`.
 * - Update `AppData` and `DatabaseService.getAppData` to match your schema.
 */
export function useCoreDataExample(options?: { enabled?: boolean }) {
  const { user } = useAuth();

  return useQuery<AppData>({
    queryKey: ['app-data', user?.id],
    queryFn: () => DatabaseService.getAppData(user!.id),
    enabled: options?.enabled !== false && !!user?.id,
  });
}


