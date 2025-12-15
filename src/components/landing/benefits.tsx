
import { motion } from 'framer-motion';
import { Heart, Sun, Coffee } from 'lucide-react';

/**
 * Benefits section highlighting key emotional outcomes for users.
 * Renders a grid of three benefit cards with icons, titles, and descriptions.
 * Purely presentational: safe to change copy, icons, or layout structure.
 * When editing, keep the benefits array shape to preserve animations.
 */
const Benefits = () => {
    return (
        <section className="py-12 md:py-24 bg-primary/5 relative overflow-hidden">
            <div className="container px-4 mx-auto text-center max-w-4xl">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl md:text-5xl font-medium mb-16"
                >
                    More Than Just Software. <br />
                    <span className="text-primary">It Changes How You Work.</span>
                </motion.h2>

                <div className="grid md:grid-cols-3 gap-12">
                    {[
                        {
                            icon: <Heart className="w-10 h-10 text-rose-500" />,
                            title: "Refocus on What Matters",
                            desc: "Spend your time with customers, not buried in admin work."
                        },
                        {
                            icon: <Sun className="w-10 h-10 text-amber-500" />,
                            title: "Calm Mornings",
                            desc: "Start each day knowing your pipeline and priorities are under control."
                        },
                        {
                            icon: <Coffee className="w-10 h-10 text-brown-500" />,
                            title: "Work–Life Balance",
                            desc: "Leave on time while your systems keep running in the background."
                        }
                    ].map((benefit, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2 }}
                            className="flex flex-col items-center"
                        >
                            <div className="mb-6 p-4 bg-background rounded-full shadow-lg">
                                {benefit.icon}
                            </div>
                            <h3 className="text-xl font-semibold mb-3">{benefit.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {benefit.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Benefits;
