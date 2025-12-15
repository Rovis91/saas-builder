import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PublicNavbar from '@/components/shared/public-navbar';
import { cn } from '@/lib/utils';

/**
 * Password setup page for invited users
 *
 * This page handles the password creation flow for users who have been invited to join the platform.
 * It validates that the user is accessing via a valid invite link, collects their password, and
 * securely sets it using Supabase's built-in user update functionality.
 *
 * Usage: Automatically accessed when users click invite links containing 'type=invite' in URL hash
 *
 * Extension points:
 * - Add password strength indicators by modifying validation logic
 * - Integrate with custom password policies by extending the validation function
 * - Add additional user onboarding steps after successful password setup
 */

const SetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isValidInvite, setIsValidInvite] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Security: Validate that this is an invite flow
        // Supabase passes auth tokens in the URL hash (after #)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const type = hashParams.get('type');

        if (type !== 'invite') {
            // Not an invite link - redirect to login
            console.warn('SetPassword accessed without valid invite token');
            navigate('/login', { replace: true });
        } else {
            setIsValidInvite(true);
        }
    }, [navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            // Security: Use Supabase's built-in updateUser method
            // This is the secure, recommended way to set passwords for invited users
            // The user is already authenticated via the invite token in the URL
            const { error: updateError } = await supabase.auth.updateUser({
                password: password
            });

            if (updateError) {
                // Handle specific error cases
                if (updateError.message.includes('session')) {
                    setError('Invalid session. Please use the most recent invitation link.');
                } else if (updateError.message.includes('expired')) {
                    setError('The invitation link has expired. Please request a new invitation.');
                } else {
                    setError(updateError.message);
                }
                return;
            }

            // Success - user is now authenticated with their new password
            // Redirect to dashboard
            navigate('/dashboard', { replace: true });
        } catch (err) {
            console.error('Error setting password:', err);
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    // Don't render the form until we've validated the invite token
    if (!isValidInvite) {
        return null;
    }

    return (
        <div className="min-h-screen bg-background">
            <PublicNavbar />
            <div className="min-h-screen flex items-center justify-center p-4 pt-24">
                <div className="w-full max-w-md">
                        <div className={cn("flex flex-col gap-6")}>
                            <div className="bg-card text-card-foreground p-6 rounded-lg border shadow-sm">
                                <h1 className="text-xl font-semibold text-center mb-2">
                                    Welcome to the Platform
                                </h1>
                                <p className="text-sm text-muted-foreground text-center mb-6">
                                    Set your password to activate your account
                                </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="password" className="text-sm font-medium">
                                        Password
                                    </label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Minimum 6 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={6}
                                        disabled={loading}
                                        autoFocus
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="confirmPassword" className="text-sm font-medium">
                                        Confirm Password
                                    </label>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="Confirm your password"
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
                                    {loading ? 'Activating...' : 'Activate Account'}
                                </Button>

                                <p className="text-sm text-muted-foreground text-center">
                                    Once your password is set, you will be automatically logged in
                                </p>
                            </form>
                        </div>

                        <p className="text-center text-sm text-muted-foreground">
                            By continuing, you agree to our{' '}
                            <a href="/terms-and-conditions" className="underline underline-offset-4 hover:text-primary">
                                Terms of Service
                            </a>{' '}
                            and{' '}
                            <a href="/privacy-policy" className="underline underline-offset-4 hover:text-primary">
                                Privacy Policy
                            </a>
                            .
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SetPassword;
