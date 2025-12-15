import { toast } from 'sonner';
import { telegramService } from '@/utils/telegram.utils';
import { supabase } from '@/lib/supabase';

/**
 * Centralized error handling with toast, console logging, and Telegram reporting.
 * Use `errorService.handle(error, context)` for async flows to notify users and capture context.
 * Non-blocking: telemetry is fire-and-forget; UI isn’t delayed by logging.
 * Safe to extend with additional reporters (e.g., Sentry) inside `handle`.
 * Keep user-facing messages short; preserve the original error for logs/telemetry.
 */

export const errorService = {
  handle: (error: unknown, context?: string) => {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    console.error(`[Error${context ? ` - ${context}` : ''}]:`, error);
    toast.error(message);

    // Send to Telegram (non-blocking, fire and forget)
    supabase.auth.getUser()
      .then(({ data: { user } }) => {
        telegramService.sendError(error, context, user?.id, user?.email).catch(() => {
          // Already handled silently in telegramService
        });
      })
      .catch(() => {
        // Fail silently if auth check fails - try sending without user info
        telegramService.sendError(error, context).catch(() => {
          // Already handled silently in telegramService
        });
      });
  },

  handleNetworkError: () => {
    toast.error('Network connection lost. Please check your internet connection.');
  }
};

