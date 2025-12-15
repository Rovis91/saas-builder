
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * Final call-to-action section at the bottom of the landing page.
 * Reinforces the main value proposition and drives users to registration.
 * Purely presentational: safe to tweak copy, layout, or button styling.
 * Keep the navigation target paths consistent with the routing configuration.
 */
const FinalCTA = () => {
    const navigate = useNavigate();

    return (
        <section className="py-16 md:py-32 relative overflow-hidden flex items-center justify-center">
            {/* Background with gradient and noise */}
            <div className="absolute inset-0 bg-primary text-primary-foreground">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-black/20" />
            </div>

            <div className="container px-4 mx-auto relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="max-w-4xl mx-auto"
                >
                    <h2 className="text-4xl md:text-6xl lg:text-7xl font-medium mb-8 leading-tight">
                        Your Future Customers <br />
                        <span className="italic opacity-90">Are Waiting.</span>
                    </h2>

                    <p className="text-xl md:text-2xl text-primary-foreground/80 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Stop losing time to setup and busywork. Start moving your product forward today.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Button
                            size="lg"
                            variant="secondary"
                            className="rounded-full text-xl px-10 py-8 h-auto shadow-2xl hover:shadow-white/20 hover:scale-105 transition-all duration-300"
                            onClick={() => navigate('/register')}
                        >
                            Start my free trial
                            <ArrowRight className="ml-2 w-6 h-6" />
                        </Button>
                    </div>

                    <p className="mt-8 text-sm text-primary-foreground/60">
                        Join thousands of founders and teams already shipping faster.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};

export default FinalCTA;
