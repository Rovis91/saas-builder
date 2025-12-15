
import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { STRIPE_PLANS, type BillingInterval } from '@/lib/stripe-plans';
import { cn } from '@/lib/utils';

/**
 * Pricing section displaying plans backed by Stripe configuration.
 * Uses the shared STRIPE_PLANS config and allows toggling between monthly and yearly billing.
 * All copy is generic so the template can be reused across products.
 * When extending, keep plan IDs in sync with Stripe and avoid changing the billing logic.
 */
const Pricing = () => {
    const navigate = useNavigate();
    const [billingInterval, setBillingInterval] = useState<BillingInterval>('year');

    const planFeatures: Record<string, string[]> = {
        essentiel: [
            "1 user, 1 project space",
            "Real-time updates on key activity",
            "Email notifications included",
            "Standard support"
        ],
        professionnel: [
            "Up to 5 users, 10 projects",
            "Advanced filters, views, and segments",
            "Instant in-app and email notifications",
            "Priority support",
            "Ready for CRM integrations"
        ],
        entreprise: [
            "Unlimited users and projects",
            "Team and permission management",
            "Full API access",
            "Dedicated account partner",
            "White-label reporting and exports"
        ]
    };

    const planDescriptions: Record<string, string> = {
        essentiel: "Perfect to validate your idea and get your first customers.",
        professionnel: "Built for growing teams who need to move fast.",
        entreprise: "Everything larger companies need to scale operations."
    };

    const planCtas: Record<string, string> = {
        essentiel: "Start free",
        professionnel: "Get started",
        entreprise: "Talk to sales"
    };

    return (
        <section className="py-12 md:py-24 bg-muted/30 relative" id="pricing">
            <div className="container px-4 mx-auto">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-5xl font-medium mb-6"
                    >
                        Invest in Your Growth
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-muted-foreground"
                    >
                        For less than one SaaS subscription, get a reusable, high-converting landing page.
                    </motion.p>
                </div>

                {/* Billing interval toggle */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <button
                        type="button"
                        onClick={() => setBillingInterval('month')}
                        className={cn(
                            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                            billingInterval === 'month'
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                    >
                        Monthly
                    </button>
                    <button
                        type="button"
                        onClick={() => setBillingInterval('year')}
                        className={cn(
                            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                            billingInterval === 'year'
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                    >
                        Yearly
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
                    {STRIPE_PLANS.map((plan, index) => {
                        const isPopular = index === 1; // Middle plan is highlighted as most popular
                        // Always show a monthly-equivalent price: use month price for monthly, or year/12 for annual.
                        const monthlyPrice = billingInterval === 'month' 
                            ? plan.price.month 
                            : plan.price.year / 12;
                        
                        return (
                        <motion.div
                            key={plan.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="relative"
                        >
                            <Card className={`h-full flex flex-col transition-all duration-300 ${isPopular
                                    ? 'border-primary shadow-2xl scale-105 z-10 bg-background'
                                    : 'border-border shadow-md hover:shadow-xl bg-background/50'
                                }`}>
                                <CardHeader className="text-center pt-8 pb-4">
                                    <CardTitle className="text-2xl font-bold mb-2">{plan.name}</CardTitle>
                                    <p className="text-sm text-muted-foreground min-h-[40px]">{planDescriptions[plan.id]}</p>
                                </CardHeader>
                                <CardContent className="flex-grow text-center">
                                    <div className="mb-8">
                                        <div className="flex items-baseline justify-center gap-1">
                                            <span className="text-4xl font-bold">{Math.round(monthlyPrice)}€</span>
                                            <span className="text-muted-foreground">/month</span>
                                        </div>
                                        {billingInterval === 'year' && plan.id !== 'essentiel' && (
                                            <div className="mt-2">
                                                <span className="text-sm text-muted-foreground">
                                                    billed annually
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <ul className="space-y-4 text-left">
                                        {planFeatures[plan.id]?.map((feature, i) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                                <span className="text-sm">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                                <CardFooter className="pt-4 pb-8">
                                    <Button
                                        variant={isPopular ? "default" : "outline"}
                                        className={`w-full rounded-full py-6 text-lg ${isPopular ? 'shadow-lg hover:shadow-xl' : ''}`}
                                        onClick={() => navigate('/register')}
                                    >
                                        {planCtas[plan.id]}
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                        );
                    })}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="mt-16 text-center"
                >
                    <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        No commitment. Cancel anytime. 14-day free trial included.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};

export default Pricing;
