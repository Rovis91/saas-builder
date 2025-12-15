import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Navbar01 } from './navbar';
import { useAuth } from '@/hooks/useAuth';

/**
 * Protected layout for authenticated areas of the app.
 *
 * What it does:
 * - Guards nested routes behind authentication using `useAuth`.
 * - Loads shared app data through `useCoreData` and wires it into the navbar.
 * - Provides consistent loading and error states for authenticated pages.
 *
 * How it is used:
 * - Wrap protected routes in `App.tsx` with `<Route element={<ProtectedLayout />}>`.
 * - Child routes are rendered via `<Outlet />` once the user is authenticated.
 *
 * How to extend safely:
 * - You can customize `navigationLinks` to match your app's sections.
 * - You can enrich `navbarUser` with more profile fields from your data model.
 * - For a public-only template (no auth), simply do NOT use `ProtectedLayout` in your router;
 *   the component can stay defined here without being mounted.
 */

// Navigation links configuration for the authenticated navbar.
// These are examples and should be adapted to your own product sections.
const navigationLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/prospection', label: 'Prospection' },
  { href: '/portefeuille', label: 'Portefeuille' },
  { href: '/crm', label: 'CRM' },
];

// Shared state components for consistent loading and error states
export const LoadingState = () => (
  <div className="h-screen flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <div className="text-lg text-muted-foreground">
        Checking authentication…
      </div>
    </div>
  </div>
);

export const ErrorState = ({ error, context }: { error: Error; context: string }) => (
  <div className="h-full flex items-center justify-center">
    <div className="flex flex-col items-center gap-4 max-w-lg text-center">
      <div className="text-lg font-semibold text-destructive">
        Error while loading data {context}
      </div>
      <p className="text-sm text-muted-foreground">{error.message}</p>
      <Button variant="outline" onClick={() => window.location.reload()}>
        Retry
      </Button>
    </div>
  </div>
);

export const ProtectedLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  // NOTE: `useCoreData` is shown here in comments below as a reference
  // implementation. For the base template we do not fetch any additional
  // data to keep things backend-agnostic.
  // const { data: coreData } = useCoreData();

  // Redirect to login if not authenticated (after loading is complete).
  // We also preserve the intended destination in the URL so that,
  // after login, the user can be brought back to where they wanted to go.
  useEffect(() => {
    if (!loading && !user) {
      const currentPath = location.pathname + location.search;
      const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;
      navigate(loginUrl, { replace: true });
    }
  }, [loading, user, navigate, location]);

  // Show loading while checking authentication or redirecting.
  if (loading || !user) {
    return <LoadingState />;
  }

  // Example domain-level security check (schema-specific, disabled in template):
  //
  // In a real application you might verify that the authenticated user also has
  // a corresponding profile/agent record in your domain data. The base template
  // keeps `AppData` schema-agnostic, so we do NOT rely on any specific fields
  // here to keep compilation and type-checking simple.
  //
  // To enable this pattern, first extend `AppData` with an `agent` (or similar)
  // entity, then uncomment and adapt the block below:
  //
  // if (!loading && user && coreData && !coreData.agent) {
  //   return (
  //     <div className="h-screen flex items-center justify-center">
  //       <div className="flex flex-col items-center gap-4 max-w-lg text-center p-6">
  //         <div className="text-lg font-semibold text-destructive">
  //           Account disabled or not found
  //         </div>
  //         <p className="text-sm text-muted-foreground">
  //           Your authenticated user exists but no associated profile was found.
  //           This usually means the account has been removed by an administrator.
  //         </p>
  //         <Button variant="outline" onClick={() => supabase.auth.signOut()}>
  //           Sign out
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // }

  const navigationLinksWithActive = navigationLinks.map(link => ({
    ...link,
    active: location.pathname === link.href,
  }));

  // Construct NavbarUser from authenticated user data.
  // The template does not assume any particular `AppData` shape, so we only
  // use the basic auth user information here. You can wire additional profile
  // fields from `coreData` once your schema is defined.
  const navbarUser = {
    name: user.email?.split('@')[0] || 'User',
    email: user.email || '',
    avatar: (user.user_metadata?.avatar_url as string | undefined),
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="flex-shrink-0">
        <Navbar01
          isAuthenticated={true}
          user={navbarUser}
          navigationLinks={navigationLinksWithActive}
        />
      </div>
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
};
