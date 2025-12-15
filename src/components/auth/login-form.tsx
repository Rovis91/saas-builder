import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/useAuth"
import { useState } from "react"

/**
 * Login form for TrackImmo users.
 * Rendered on the auth page to authenticate with email/password.
 * Calls `signIn` from `useAuth` and surfaces inline errors to the user.
 * Extend with OAuth providers by wiring new handlers and buttons here.
 * Keep this file presentation-focused; avoid embedding business logic.
 */

interface LoginFormProps extends React.ComponentProps<"div"> {
  onToggleMode?: () => void;
}

export function LoginForm({
  className,
  onToggleMode,
  ...props
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn /*, signInWithGoogle */ } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: authError } = await signIn(email, password);
      if (authError) {
        setError(authError.message);
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="bg-card text-card-foreground p-6 rounded-lg border shadow-sm">
        <h1 className="text-xl font-semibold text-center mb-6">Welcome to TrackImmo</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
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
            <div className="flex items-center">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <a href="#" className="ml-auto text-sm underline-offset-4 hover:underline">
                Forgot password?
              </a>
            </div>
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

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onToggleMode}
              className="underline underline-offset-4 hover:text-primary"
              disabled={loading}
            >
              Sign up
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
