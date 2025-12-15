
import { motion } from 'framer-motion';
import { XCircle, Clock, Frown } from 'lucide-react';

/**
 * Problem section that surfaces key pain points for the target audience.
 * Uses a small configuration array to render animated cards with icons and copy.
 * Purely presentational: safe to change text or icons without touching layout logic.
 */
const Problem = () => {
    const painPoints = [
        {
            icon: <Clock className="w-8 h-8 text-destructive" />,
            title: "Lost Time",
            description: "Hours lost chasing manual tasks across tools and tabs."
        },
        {
            icon: <XCircle className="w-8 h-8 text-destructive" />,
            title: "Missed Opportunities",
            description: "Others move faster while you are stuck updating spreadsheets."
        },
        {
            icon: <Frown className="w-8 h-8 text-destructive" />,
            title: "Constant Stress",
            description: "Overwhelmed by notifications, follow-ups, and never-ending to‑do lists."
        }
    ];

    return (
        <section id="problem" className="py-12 md:py-24 bg-muted/30 relative overflow-hidden">
            <div className="container px-4 mx-auto">
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <motion.span
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-sm font-semibold tracking-widest text-destructive uppercase mb-4 block"
                    >
                        The reality
                    </motion.span>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-5xl font-medium mb-6"
                    >
                        Why did you start this business?
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-muted-foreground"
                    >
                        You wanted to create value for customers, not fight with admin work all day.
                    </motion.p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {painPoints.map((point, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2 }}
                            className="bg-background p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow duration-300"
                        >
                            <div className="bg-destructive/10 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
                                {point.icon}
                            </div>
                            <h3 className="text-xl font-semibold mb-3 text-center">{point.title}</h3>
                            <p className="text-muted-foreground text-center leading-relaxed">
                                {point.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Problem;
