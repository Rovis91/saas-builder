import { Link } from 'react-router-dom';

/**
 * Simple, reusable footer for public/marketing pages.
 *
 * This component is intentionally minimal so it can be copied or replaced
 * in other SaaS templates. Feel free to:
 * - Swap the brand name and links
 * - Add social icons or extra columns
 * - Reuse the same layout across multiple public pages
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-background/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground md:flex-row md:text-sm">
        <span className="font-medium">
          Your SaaS &copy; {currentYear}
        </span>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Example legal links – safe to customize or remove */}
          <Link
            to="/terms"
            className="hover:text-foreground transition-colors"
          >
            Terms of Service
          </Link>
          <Link
            to="/privacy"
            className="hover:text-foreground transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


