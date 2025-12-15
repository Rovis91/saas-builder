
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

/**
 * Guarantee section to reduce purchase friction and build trust.
 * Shows an icon, headline, supporting copy, and reassurance bullets.
 * Copy can be adapted to match the business model (trial length, support level, etc.).
 * Visual structure should remain similar to keep the design coherent.
 */
const Guarantee = () => {
    return (
        <section className="py-12 md:py-24 bg-background relative overflow-hidden">
            <div className="container px-4 mx-auto">
                <div className="max-w-4xl mx-auto bg-primary/5 rounded-3xl p-8 md:p-16 border border-primary/10 text-center relative">
                    {/* Decorative background elements */}
                    <div className="absolute top-0 left-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-40 h-40 bg-secondary/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="mx-auto w-20 h-20 bg-background rounded-full flex items-center justify-center shadow-lg mb-8 text-primary">
                            <Shield className="w-10 h-10" />
                        </div>

                        <h2 className="text-3xl md:text-4xl font-medium mb-6">
                            Our Peace-of-Mind Guarantee
                        </h2>

                        <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
                            Try it free for 14 days. If it’s not a clear win for you and your team, cancel without paying anything.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm font-medium text-foreground/80">
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                14-day free trial
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                Cancel anytime in one click
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                24/7 support included
                            </span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Guarantee;
