import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CheckCheck } from 'lucide-react';

/**
 * Minimal shape required for a notification.
 * Extend this interface in your project if you need extra fields.
 */
export interface BaseNotification {
  id: string;
  title: string;
  message: string;
  read?: boolean;
}

export type NotificationVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

const VARIANT_STYLES: Record<NotificationVariant, { background: string; border: string }> = {
  default: {
    background: 'bg-background',
    border: 'border-border',
  },
  success: {
    background: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-900',
  },
  warning: {
    background: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-900',
  },
  error: {
    background: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-200 dark:border-red-900',
  },
  info: {
    background: 'bg-sky-50 dark:bg-sky-950/40',
    border: 'border-sky-200 dark:border-sky-900',
  },
};

/**
 * NotificationCard - Generic card to display app notifications.
 *
 * Features:
 * - Title + message with read/unread styling
 * - Optional "mark as read" action
 * - Optional click handler for navigation (e.g. open detail page)
 * - Visual variants (info/success/warning/error)
 *
 * @example
 * ```tsx
 * <NotificationCard
 *   notification={{ id: '1', title: 'New signup', message: 'John created an account', read: false }}
 *   variant="success"
 *   onMarkAsRead={(id) => markAsRead(id)}
 *   onClick={(notification) => navigate(`/notifications/${notification.id}`)}
 * />
 * ```
 */
export interface NotificationCardProps<TNotification extends BaseNotification = BaseNotification> {
  notification: TNotification;
  onMarkAsRead?: (notification: TNotification) => void;
  isMarkingRead?: boolean;
  onClick?: (notification: TNotification) => void;
  variant?: NotificationVariant;
  className?: string;
}

export function NotificationCard<TNotification extends BaseNotification>({
  notification,
  onMarkAsRead,
  isMarkingRead = false,
  onClick,
  variant = 'default',
  className,
}: NotificationCardProps<TNotification>) {
  const { background, border } = VARIANT_STYLES[variant];
  const isRead = !!notification.read;

  const handleClick = () => {
    if (!onClick) return;
    onClick(notification);
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-3 p-3 rounded-lg border transition-colors',
        isRead ? 'bg-muted/20' : 'hover:bg-accent/40',
        background,
        border,
        onClick && 'cursor-pointer',
        className,
      )}
      onClick={handleClick}
      aria-live="polite"
      role="status"
    >
      <div className="flex-1">
        <h4
          className={cn(
            'font-medium text-sm mb-1',
            isRead ? 'text-muted-foreground' : 'text-foreground',
          )}
        >
          {notification.title}
        </h4>

        <p
          className={cn(
            'text-xs',
            isRead ? 'text-muted-foreground/80' : 'text-muted-foreground',
            onClick && 'underline decoration-dotted underline-offset-2 group-hover:text-foreground',
          )}
        >
          {notification.message}
        </p>
      </div>

      {!isRead && onMarkAsRead && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={(e) => {
            e.stopPropagation();
            onMarkAsRead(notification);
          }}
          disabled={isMarkingRead}
          aria-label="Mark notification as read"
        >
          <CheckCheck className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}
