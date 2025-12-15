import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useCoreData } from '@/hooks/useCoreData';
import { SignupForm } from '@/components/auth/signup-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { XCircle } from 'lucide-react';
import PublicNavbar from '@/components/shared/public-navbar';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';
  const checkoutStatus = searchParams.get('checkout');
  const { user, loading: authLoading } = useAuth();

  // Only load core data if user exists AND we're not in checkout flow
  const shouldLoadData = user && !checkoutStatus;
  const { data: coreData, isLoading: dataLoading } = useCoreData({
    enabled: !!shouldLoadData
  });

  const [showCancelMessage, setShowCancelMessage] = useState(false);

  // Handle checkout cancel message (success is handled by Dashboard)
  useEffect(() => {
    if (checkoutStatus !== 'canceled') {
      return;
    }

    const showTimer = setTimeout(() => {
      setShowCancelMessage(true);
    }, 0);

    // Clear the query param after showing message
    const clearTimer = setTimeout(() => {
      navigate('/register', { replace: true });
      setShowCancelMessage(false);
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(clearTimer);
    };
  }, [checkoutStatus, navigate]);

  // Redirect logic: Only redirect if user is logged in AND has completed checkout
  // With the new flow, user is only created when they click "Join", so if user exists
  // and has stripe_customer_id, they've completed the full flow
  useEffect(() => {
    // Don't redirect while auth or data is loading
    if (authLoading || dataLoading) {
      return;
    }

    // Don't redirect if in checkout flow (showing success/cancel messages)
    if (checkoutStatus) {
      return;
    }

    // Only redirect if user exists AND has completed signup flow
    // In a real app, you might check for profile completion, subscription status, etc.
    // For template purposes, we'll redirect if user exists and core data is loaded
    if (user && coreData) {
      navigate(redirectTo, { replace: true });
    }
    // If user doesn't exist yet, they're in signup flow - stay on register page
  }, [user, coreData, authLoading, dataLoading, checkoutStatus, navigate, redirectTo]);

  const handleToggleMode = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="min-h-screen flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-md space-y-4">
          {showCancelMessage && (
            <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
              <XCircle className="h-4 w-4 text-yellow-600" />
              <AlertTitle className="text-yellow-800 dark:text-yellow-200">
                Payment Cancelled
              </AlertTitle>
              <AlertDescription className="text-yellow-700 dark:text-yellow-300">
                The payment has been cancelled. You can try again by selecting a plan below.
              </AlertDescription>
            </Alert>
          )}

          <SignupForm onToggleMode={handleToggleMode} />
        </div>
      </div>
    </div>
  );
};

export default Register;
