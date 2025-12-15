import type { Database } from './generated-types';


// Extended database types with proper JSON typing
export type ExtendedDatabase = {
  public: {
    Tables: {
      users: Database['public']['Tables']['users'];
      customers: Database['public']['Tables']['customers'];
      notifications: Database['public']['Tables']['notifications'];
      products: Database['public']['Tables']['products'];

    };
    Views: Database['public']['Views'];
    Functions: Database['public']['Functions'] & {

    };
    Enums: Database['public']['Enums'];
    CompositeTypes: Database['public']['CompositeTypes'];
  };
  graphql_public: Database['graphql_public'];
};

// Export commonly used row types for convenience
export type User = Database['public']['Tables']['users']['Row'];
export type Customer = Database['public']['Tables']['customers']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];

// Insert types
export type UserInsert = Database['public']['Tables']['users']['Insert'];

// Update types
export type UserUpdate = Database['public']['Tables']['users']['Update'];

// Enum types
export type CustomerCategory = Database['public']['Enums']['customer_category_enum'];

/**
 * JSON field typing pattern (example)
 *
 * When you add JSON/JSONB columns in your schema (e.g. a `price_history jsonb` column
 * on `public.products`), define dedicated TypeScript types here and then override the
 * corresponding row type in `ExtendedDatabase` instead of using `Json` everywhere.
 *
 * Example (illustrative only, not wired to the current schema):
 *
 * ```ts
 * export type PriceHistoryEntry = {
 *   price: number;
 *   date: string; // ISO date string
 *   source?: string; // Optional source of the price change
 * };
 *
 * export type PriceHistory = PriceHistoryEntry[];
 *
 * // In ExtendedDatabase.Tables you can then refine the product row type:
 * products: {
 *   Row: Omit<Database['public']['Tables']['products']['Row'], 'price_history'> & {
 *     price_history: PriceHistory;
 *   };
 *   Insert: Database['public']['Tables']['products']['Insert'];
 *   Update: Database['public']['Tables']['products']['Update'];
 *   Relationships: Database['public']['Tables']['products']['Relationships'];
 * };
 * ```
 *
 * This keeps your JSON fields strongly typed while still staying in sync
 * with the generated `Database` types.
 */
