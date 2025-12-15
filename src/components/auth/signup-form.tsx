import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/useAuth"
import { useState } from "react"
import { STRIPE_PLANS, getPriceId, type PlanTier, type BillingInterval } from "@/lib/stripe-plans"
import { useCheckout } from "@/hooks/useCheckout"
import { errorService } from "@/services/error.service"
import { authService } from "@/services/auth.service"

/**
 * Signup form with two steps: credential capture then plan selection.
 * Used on the auth page to create a user, profile, and optionally start checkout.
 * Relies on `useAuth` for auth, Supabase RPC for profile creation, and `useCheckout` for Stripe.
 * Keep business logic in services/hooks; this component orchestrates the flow and UI only.
 * Extend by adding fields or plans, but keep validations and plan logic consistent.
 */

interface SignupFormProps extends React.ComponentProps<"div"> {
  onToggleMode?: () => void;
}

export function SignupForm({
  className,
  onToggleMode,
  ...props
}: SignupFormProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPlanSelection, setShowPlanSelection] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('year');
  const { signUp } = useAuth();
  const { redirectToCheckout, loading: checkoutLoading } = useCheckout();

  // Step 1: Validate form and show plan selection (don't create user yet)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Get trimmed values
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    // Validate required fields first
    if (!trimmedFirstName || !trimmedLastName || !trimmedEmail || !trimmedPassword || !trimmedConfirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    // Validate password confirmation
    if (trimmedPassword !== trimmedConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // All validations passed - move to plan selection step
    setShowPlanSelection(true);
  };

  // Step 2: User selects a plan (just store selection, don't do anything yet)
  const handlePlanSelection = (planId: PlanTier) => {
    setSelectedPlan(planId);
    setError('');
  };

  // Step 3: Join button - create user, agent, agency, and redirect to checkout (or dashboard for free plan) in one atomic operation
  const handleJoin = async () => {
    if (!selectedPlan) {
      setError('Please select a plan.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Step 3a: Create authenticated user
      const { error: authError, user } = await signUp(email, password);
      if (authError) {
        setError(authError.message);
        return;
      }

      if (!user) {
        setError('Account created but unable to retrieve your profile. Contact support.');
        return;
      }

      // Step 3b: Create user profile (kept separate to show specific error)
      // For more complex account creation flows, you can replace this with a Supabase RPC
      // that handles multiple inserts in a single transaction.
      try {
        await authService.createUserProfile({
          userId: user.id,
          firstName,
          lastName,
          email,
          phone,
        });
      } catch (profileError) {
        console.error('Error creating user profile:', profileError);
        setError('Account created but an error occurred while creating the profile. Contact support.');
        return;
      }

      // Step 3c: Handle payment - skip Stripe for free plan, redirect to checkout for paid plans
      if (selectedPlan === 'essentiel') {
        // Free plan - redirect directly to dashboard
        window.location.href = `${window.location.origin}/dashboard`;
      } else {
        // Paid plan - redirect to Stripe Checkout
        const priceId = getPriceId(selectedPlan, billingInterval);
        await redirectToCheckout(priceId);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      errorService.handle(err instanceof Error ? err : new Error(errorMessage), 'Signup');
    } finally {
      setLoading(false);
    }
  };

  if (showPlanSelection) {
    return (
      <div className={cn("w-full flex justify-center", className)} {...props}>
        <div
          className={cn(
            "flex flex-col gap-10 w-full max-w-screen-xl lg:max-w-[1320px] xl:max-w-[1440px] md:min-w-[960px] mx-auto px-3 sm:px-6 lg:px-8"
          )}
        >
        <div className="w-full bg-card text-card-foreground p-4 sm:p-6 lg:p-9 xl:p-12 rounded-2xl border shadow-lg">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-semibold text-center mb-4">Choose your plan</h1>

            {/* Billing interval toggle */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <button
                type="button"
                onClick={() => setBillingInterval('month')}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  billingInterval === 'month'
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingInterval('year')}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  billingInterval === 'year'
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                Yearly
              </button>
            </div>
          </div>

          {/* Plans grid - responsive: 1 column on mobile, 3 columns on desktop */}
          <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 xl:gap-10 mb-8 justify-items-stretch md:justify-items-center">
            {STRIPE_PLANS.map((plan, index) => {
              const isPopular = index === 1; // Professionnel is popular
              // Always show monthly price: use month price for monthly, or year/12 for annual
              const monthlyPrice = billingInterval === 'month' 
                ? plan.price.month 
                : plan.price.year / 12;

              return (
                <div
                  key={plan.id}
                  className={cn(
                    "cursor-pointer border-2 transition-all duration-300 p-4 sm:p-6 rounded-xl flex flex-col h-full relative",
                    selectedPlan === plan.id
                      ? 'border-primary bg-primary/5 shadow-lg md:scale-[1.02]'
                      : 'border-border hover:border-primary/50 hover:bg-muted/30',
                    isPopular && !selectedPlan && 'border-primary/50'
                  )}
                  onClick={() => handlePlanSelection(plan.id)}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-0 right-0 flex justify-center z-10">
                      <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full shadow-sm">
                        Popular
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col h-full">
                    <div className="mb-4 text-center">
                      <h3 className="font-semibold text-lg sm:text-xl">{plan.name}</h3>
                      <div className="flex flex-col items-center mt-2">
                        <div className="flex items-baseline justify-center">
                          <span className="text-3xl sm:text-4xl font-bold">{Math.round(monthlyPrice)}€</span>
                          <span className="text-muted-foreground text-sm sm:text-base ml-1">/month</span>
                        </div>
                        {billingInterval === 'year' && plan.id !== 'essentiel' && (
                          <div className="mt-1">
                            <span className="text-xs text-muted-foreground">
                              billed annually
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex-grow">
                      {/* Template-friendly placeholder: add your own plan features here */}
                      <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                          <span>
                            Here you can list key features and limits for the <span className="font-medium">{plan.name}</span> plan.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                          <span>Replace this text with another benefit that differentiates this tier.</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-4 sm:mt-6 pt-4 border-t border-border/50 flex items-center justify-center">
                      <div className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                        selectedPlan === plan.id ? "border-primary bg-primary" : "border-muted-foreground/30"
                      )}>
                        {selectedPlan === plan.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {error && (
            <p className="text-sm text-destructive mt-4 text-center">{error}</p>
          )}

          <Button
            onClick={handleJoin}
            disabled={!selectedPlan || loading || checkoutLoading}
            className="w-full mt-4 sm:mt-6 text-base sm:text-lg py-6"
            size="lg"
          >
            {loading || checkoutLoading
              ? 'Creating your account...'
              : selectedPlan
                ? `Join ${STRIPE_PLANS.find(p => p.id === selectedPlan)?.name}`
                : 'Select a plan'}
          </Button>

          <button
            type="button"
            onClick={() => setShowPlanSelection(false)}
            className="w-full mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
            disabled={loading || checkoutLoading}
          >
            Back to form
          </button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="bg-card text-card-foreground p-6 rounded-lg border shadow-sm">
        <h1 className="text-xl font-semibold text-center mb-6">Create your TrackImmo account</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium">
                First name <span className="text-destructive">*</span>
              </label>
              <Input
                id="firstName"
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium">
                Last name <span className="text-destructive">*</span>
              </label>
              <Input
                id="lastName"
                type="text"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">Phone</label>
            <Input
              id="phone"
              type="tel"
              placeholder="+33 6 12 34 56 78"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password <span className="text-destructive">*</span>
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-sm font-medium">
              Confirm password <span className="text-destructive">*</span>
            </label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create account'}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onToggleMode}
              className="underline underline-offset-4 hover:text-primary"
              disabled={loading}
            >
              Sign in
            </button>
          </p>
        </form>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        By continuing, you agree to our{' '}
        <a href="/terms-of-service" className="underline underline-offset-4 hover:text-primary">
          Terms of Service
        </a>{' '}
        and our{' '}
        <a href="/privacy-policy" className="underline underline-offset-4 hover:text-primary">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  )
}
