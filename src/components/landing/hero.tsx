
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * Hero section for the public landing page.
 * Renders the main headline, subheadline, and primary calls to action.
 * Used at the top of the marketing layout and is purely presentational.
 * Safe to adjust copy, animations, or button labels without affecting routing logic.
 */
const Hero = () => {
    const navigate = useNavigate();

    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20 pb-12 md:pt-32 md:pb-20" data-testid="hero-section">
            {/* Background Elements */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s' }} />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
            </div>

            <div className="container px-4 py-6 mx-auto text-center z-10 max-w-6xl">

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                    className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.1] mb-8 text-foreground"
                    data-testid="hero-title"
                >
                    Never Miss Another <br />
                    <span className="text-primary">Opportunity.</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                    className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed"
                >
                    Get the right opportunities in real time, without manual chasing or context switching.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
                >
                    <Button
                        variant="outline"
                        size="lg"
                        className="rounded-full text-lg px-8 py-6 h-auto shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                        onClick={() => navigate('/demo')}
                    >
                        View demo
                        <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                    <Button
                        size="lg"
                        className="rounded-full text-lg px-8 py-6 h-auto shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 bg-primary text-primary-foreground"
                        onClick={() => navigate('/register')}
                    >
                        Start free 14-day trial
                        <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                    
                </motion.div>

                {/* Dashboard Preview / Visual Element */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
                    className="relative mx-auto max-w-5xl rounded-xl border border-border/50 bg-background/50 shadow-2xl backdrop-blur-sm overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
                    <img
                        src="/kanban.png"
                        alt="Product dashboard preview"
                        className="w-full h-auto rounded-xl opacity-90"
                    />
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
