import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/theme-toggle';

/**
 * PublicNavbar - Minimal, reusable top navigation bar for public/marketing pages.
 *
 * Features:
 * - Clickable logo / brand area
 * - Optional primary CTA button (e.g. "Log in" or "Get started")
 * - Optional theme toggle
 *
 * @example
 * ```tsx
 * <PublicNavbar
 *   brandName="Acme SaaS"
 *   logo={<img src="/logo.svg" alt="Acme SaaS" className="h-8 w-auto" />}
 *   onLogoClick={() => navigate('/')}
 *   primaryActionLabel="Sign in"
 *   onPrimaryActionClick={() => navigate('/login')}
 * />
 * ```
 */
export interface PublicNavbarProps {
  /** Custom logo node (image, icon, etc.) */
  logo?: ReactNode;
  /** Text label shown next to the logo */
  brandName?: string;
  /** Called when the logo/brand area is clicked */
  onLogoClick?: () => void;
  /** Label for the primary action button (e.g. "Login") */
  primaryActionLabel?: string;
  /** Called when the primary action button is clicked */
  onPrimaryActionClick?: () => void;
  /** Whether to show the theme toggle button */
  showThemeToggle?: boolean;
  /** Extra classes for the nav container */
  className?: string;
}

const PublicNavbar = ({
  logo,
  brandName = 'Your SaaS',
  onLogoClick,
  primaryActionLabel = 'Sign in',
  onPrimaryActionClick,
  showThemeToggle = true,
  className = '',
}: PublicNavbarProps) => {
  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b border-border/40 ${className}`}
    >
      <button
        type="button"
        className="flex items-center gap-2 cursor-pointer bg-transparent border-none p-0 text-left"
        onClick={onLogoClick}
        aria-label={brandName}
      >
        {logo}
        <span className="text-xl font-bold tracking-tight">{brandName}</span>
      </button>

      <div className="flex items-center gap-4">
        {showThemeToggle && <ThemeToggle />}
        {onPrimaryActionClick && (
          <Button
            onClick={onPrimaryActionClick}
            variant="default"
            className="rounded-full px-6 shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {primaryActionLabel}
          </Button>
        )}
      </div>
    </nav>
  );
};

export default PublicNavbar;
