
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Quote } from 'lucide-react';

/**
 * Social proof section with testimonial cards.
 * Renders a grid of static testimonials to build trust and credibility.
 * Safe to update names, roles, images, and quotes without changing layout logic.
 */
const SocialProof = () => {
    const testimonials = [
        {
            name: "Sarah M.",
            role: "SaaS founder",
            image: "https://i.pravatar.cc/150?u=sarah",
            quote: "This template paid for itself on our first launch. We shipped weeks faster than expected.",
            initials: "SM"
        },
        {
            name: "Thomas L.",
            role: "Agency owner",
            image: "https://i.pravatar.cc/150?u=thomas",
            quote: "We reuse this layout across client projects. Clean, modern, and easy to customize.",
            initials: "TL"
        },
        {
            name: "Elise D.",
            role: "Product designer",
            image: "https://i.pravatar.cc/150?u=elise",
            quote: "Finally a landing page that looks premium without fighting the codebase.",
            initials: "ED"
        }
    ];

    return (
        <section className="py-12 md:py-24 bg-background">
            <div className="container px-4 mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-5xl font-medium mb-6">
                        Transformation Stories
                    </h2>
                    <p className="text-xl text-muted-foreground">
                        Join teams who turned their ideas into polished products, faster.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-8">
                    {testimonials.map((t, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.2 }}
                        >
                            <Card className="h-full border-none shadow-lg bg-muted/20 hover:bg-muted/30 transition-colors duration-300">
                                <CardContent className="p-8 flex flex-col h-full">
                                    <Quote className="w-10 h-10 text-primary/20 mb-6" />
                                    <p className="text-lg italic text-muted-foreground mb-8 flex-grow">
                                        "{t.quote}"
                                    </p>
                                    <div className="flex items-center gap-4">
                                        <Avatar className="w-12 h-12 border-2 border-primary/20">
                                            <AvatarImage src={t.image} alt={t.name} />
                                            <AvatarFallback>{t.initials}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h4 className="font-semibold text-foreground">{t.name}</h4>
                                            <p className="text-sm text-muted-foreground">{t.role}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SocialProof;
