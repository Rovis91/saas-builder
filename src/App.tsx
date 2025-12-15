import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/provider/theme-provider';
import { QueryProvider } from '@/provider/query-provider';
import Landing from '@/pages/public/Landing';
import Login from '@/pages/public/Login';
import Register from '@/pages/public/Register';
import Demo from '@/pages/public/Demo';
import SetPassword from '@/pages/public/SetPassword';
import PrivacyPolicy from '@/pages/public/PrivacyPolicy';
import TermsOfService from '@/pages/public/TermsOfService';
import NotFound from '@/pages/public/NotFound';
// NOTE: When you want to add protected routes, uncomment the line below
// and use `<ProtectedLayout>` as shown further in this file.
// import { ProtectedLayout } from '@/components/layout/protected-layout';

/**
 * Root application router.
 *
 * For the template, the app is configured as a fully public experience:
 * - All main pages are accessible without authentication.
 * - Auth-related hooks/services (Supabase, `ProtectedLayout`, etc.) are not mounted,
 *   so the app runs even if no backend is configured.
 *
 * To enable protected areas later:
 * - Import `ProtectedLayout` from `@/components/layout/protected-layout`.
 * - Wrap your private routes with a parent `<Route element={<ProtectedLayout />}>`.
 * - Keep public marketing/auth/legal pages as top-level routes (outside `ProtectedLayout`).
 *
 * Example (once you have a `Dashboard` page):
 *
 *   <Routes>
 *     // Public routes
 *     <Route path="/" element={<Landing />} />
 *     <Route path="/login" element={<Login />} />
 *
 *     // Protected routes
 *     <Route element={<ProtectedLayout />}>
 *       <Route path="/dashboard" element={<Dashboard />} />
 *       <Route path="/settings" element={<Settings />} />
 *     </Route>
 *   </Routes>
 */
function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <ThemeProvider>
          <Routes>
            {/* Public marketing/demo routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/demo" element={<Demo />} />

            {/* Auth routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/set-password" element={<SetPassword />} />

            {/* Legal / informational routes */}
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ThemeProvider>
      </BrowserRouter>
    </QueryProvider>
  );
}

export default App;
