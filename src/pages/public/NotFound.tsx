import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Sparkles, Home, Compass } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const floating: Variants = {
  initial: { y: 0, rotate: 0 },
  animate: {
    y: [-8, 8, -8],
    rotate: [-2, 2, -2],
    transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const },
  },
};

const pulse: Variants = {
  initial: { opacity: 0.2, scale: 0.8 },
  animate: {
    opacity: [0.2, 0.6, 0.2],
    scale: [0.8, 1, 0.8],
    transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const },
  },
};

const NotFound = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const destination = user ? '/dashboard' : '/';

  const handleReturn = () => {
    if (loading) return;
    navigate(destination);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background text-foreground px-6 overflow-hidden">
      <motion.div
        className="pointer-events-none absolute inset-0 blur-3xl opacity-30"
        variants={pulse}
        initial="initial"
        animate="animate"
      >
        <div className="absolute top-1/4 left-1/3 h-56 w-56 bg-primary/30 rounded-full" />
        <div className="absolute bottom-1/3 right-1/4 h-72 w-72 bg-primary/20 rounded-full" />
      </motion.div>

      <motion.div
        className="relative z-10 flex max-w-2xl flex-col items-center gap-8 text-center"
        variants={floating}
        initial="initial"
        animate="animate"
      >
        <div className="flex items-center gap-3 text-primary tracking-[0.4em] uppercase text-xs font-semibold">
          <Sparkles className="h-4 w-4" aria-hidden />
          you're lost
        </div>
        <div className="relative">
          <motion.span
            className="text-[7rem] font-black leading-none text-transparent bg-clip-text bg-gradient-to-br from-primary via-primary/80 to-primary"
            whileHover={{ scale: 1.03 }}
          >
            404
          </motion.span>
          <motion.span
            className="absolute -right-6 top-6 text-2xl rotate-12"
            animate={{ rotate: [12, 18, 12] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            🤖
          </motion.span>
        </div>
        <p className="text-lg text-muted-foreground">
          This page has gone missing. We sent a drone, an agent, and even the intern...
          no one could find it.
        </p>
        <button
          type="button"
          onClick={handleReturn}
          disabled={loading}
          className="group inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 font-semibold shadow-lg shadow-primary/30 transition hover:shadow-primary/50 disabled:opacity-60"
        >
          {user ? (
            <>
              <Home className="h-4 w-4 transition group-hover:-translate-x-0.5" aria-hidden />
              Return to Dashboard
            </>
          ) : (
            <>
              <Compass className="h-4 w-4 transition group-hover:-translate-x-0.5" aria-hidden />
              Return to Home
            </>
          )}
        </button>
      </motion.div>
    </main>
  );
};

export default NotFound;

