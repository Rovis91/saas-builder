
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { useAuth } from '@/hooks/useAuth';
import Hero from './hero';
import Problem from './problem';
import Solution from './solution';
import Benefits from './benefits';
import SocialProof from './social-proof';
import Pricing from './pricing';
import Guarantee from './guarantee';
import FinalCTA from './final-cta';
import Footer from '../landing/footer'; // Reusing existing footer for now

/**
 * Main landing page layout that stitches together all marketing sections.
 * Handles basic navigation for authentication and dashboard access.
 * Used as the public entry point for the app/template.
 * Safe to reorder, add, or remove sections while keeping the header/footer structure intact.
 */
const EmotionalLandingPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleConnection = () => {
        if (user) {
            navigate('/dashboard');
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden font-sans selection:bg-primary/20">
            {/* Navigation / Header */}
            <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b border-border/40">
                <div className="flex items-center gap-2">
                    <img src="/ti-logo.png" alt="App logo" className="h-8 w-auto" />
                    <span className="text-xl font-bold tracking-tight">Your SaaS</span>
                </div>
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <Button onClick={handleConnection} variant="default" className="rounded-full px-6 shadow-lg hover:shadow-xl transition-all duration-300">
                        {user ? 'Dashboard' : 'Log in'}
                    </Button>
                </div>
            </nav>

            <main>
                <Hero />
                <Problem />
                <Solution />
                <Benefits />
                <SocialProof />
                <Pricing />
                <Guarantee />
                <FinalCTA />
            </main>

            <Footer />
        </div>
    );
};

export default EmotionalLandingPage;
