
import { motion } from 'framer-motion';
import { CheckCircle2, Zap, ShieldCheck } from 'lucide-react';

/**
 * Solution section that visually represents the product and its key benefits.
 * Combines an abstract UI preview with a list of feature highlights.
 * All copy is generic so the template can support many SaaS or product types.
 * Safe to adjust wording, icons, or counts while keeping the general structure.
 */
const Solution = () => {
    return (
        <section className="py-12 md:py-24 bg-background relative overflow-hidden">
            <div className="container px-4 mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="lg:w-1/2 relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-3xl blur-2xl transform -rotate-6" />
                        <div className="relative bg-card border border-border rounded-3xl shadow-2xl overflow-hidden p-8">
                            {/* Abstract UI representation */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b pb-4">
                                    <div className="h-4 w-32 bg-muted rounded-full" />
                                    <div className="h-8 w-8 bg-primary/20 rounded-full" />
                                </div>
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center gap-4 p-3 bg-muted/30 rounded-xl">
                                        <div className="h-10 w-10 bg-secondary/20 rounded-full flex-shrink-0" />
                                        <div className="space-y-2 flex-1">
                                            <div className="h-3 w-3/4 bg-muted-foreground/20 rounded-full" />
                                            <div className="h-2 w-1/2 bg-muted-foreground/10 rounded-full" />
                                        </div>
                                        <div className="h-6 w-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full flex items-center justify-center font-medium">
                                            New lead
                                        </div>
                                    </div>
                                ))}
                                <div className="mt-6 p-4 bg-primary/5 rounded-xl border border-primary/10 text-center">
                                    <p className="text-primary font-medium">35 new opportunities today</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="lg:w-1/2 space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <span className="text-sm font-semibold tracking-widest text-primary uppercase mb-2 block">
                                The solution
                            </span>
                            <h2 className="text-3xl md:text-5xl font-medium mb-6">
                                Meet Your New <br />
                                <span className="text-primary">Automated Partner</span>
                            </h2>
                            <p className="text-xl text-muted-foreground leading-relaxed">
                                Your product works for you 24/7, capturing and qualifying the right opportunities based on your rules.
                            </p>
                        </motion.div>

                        <div className="space-y-6">
                            {[
                                {
                                    title: "Instant Alerts",
                                    desc: "Always be the first to know when something important happens.",
                                    icon: <Zap className="w-6 h-6 text-yellow-500" />
                                },
                                {
                                    title: "All Your Channels",
                                    desc: "A unified view across the tools and platforms your team already uses.",
                                    icon: <CheckCircle2 className="w-6 h-6 text-green-500" />
                                },
                                {
                                    title: "Peace of Mind",
                                    desc: "Never worry about missing a critical opportunity again.",
                                    icon: <ShieldCheck className="w-6 h-6 text-blue-500" />
                                }
                            ].map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.2 }}
                                    className="flex gap-4"
                                >
                                    <div className="mt-1 bg-background shadow-sm border p-2 rounded-lg h-fit">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                                        <p className="text-muted-foreground">{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Solution;
