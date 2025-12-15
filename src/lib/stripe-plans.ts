export type PlanTier = 'essentiel' | 'professionnel' | 'entreprise';
export type BillingInterval = 'month' | 'year';

/**
 * Stripe plan metadata for pricing and checkout.
 * Consumed by billing flows to display prices and fetch Stripe price IDs.
 * Env-driven so test/prod price IDs can differ without code changes.
 * Keep plan IDs stable; they are used as keys in Stripe/webhooks.
 * Safe changes: adjust numeric prices, names, or env keys; add plans carefully.
 * Extending: add new tiers by updating `PlanTier`, `STRIPE_PLANS`, and env vars.
 */
export interface Plan {
  id: PlanTier;
  name: string;
  priceId?: {
    month?: string;
    year?: string;
  };
  price: {
    month: number;
    year: number;
  };
  currency: string;
}

export const STRIPE_PLANS: Plan[] = [
  {
    id: 'essentiel',
    name: 'Essentiel',
    // Free plan: no Stripe price IDs required.
    price: {
      month: 0,
      year: 0,
    },
    currency: 'eur',
  },
  {
    id: 'professionnel',
    name: 'Professionnel',
    priceId: {
      month: import.meta.env.VITE_STRIPE_PRICE_PROFESSIONNEL_MONTH,
      year: import.meta.env.VITE_STRIPE_PRICE_PROFESSIONNEL_YEAR,
    },
    price: {
      month: 40,
      year: 432,
    },
    currency: 'eur',
  },
  {
    id: 'entreprise',
    name: 'Entreprise',
    priceId: {
      month: import.meta.env.VITE_STRIPE_PRICE_ENTREPRISE_MONTH,
      year: import.meta.env.VITE_STRIPE_PRICE_ENTREPRISE_YEAR,
    },
    price: {
      month: 70,
      year: 756,
    },
    currency: 'eur',
  },
];

export function getPlanById(id: PlanTier): Plan | undefined {
  return STRIPE_PLANS.find((plan) => plan.id === id);
}

export function getPriceId(planId: PlanTier, interval: BillingInterval): string {
  const plan = getPlanById(planId);
  if (!plan) throw new Error(`Plan ${planId} not found`);
  if (!plan.priceId) throw new Error(`Plan ${planId} does not have Stripe price IDs`);

  const priceId = plan.priceId[interval];
  if (!priceId) {
    const envKey = `VITE_STRIPE_PRICE_${planId.toUpperCase()}_${interval.toUpperCase()}`;
    throw new Error(
      `Stripe price ID not configured for plan ${planId} (${interval}). ` +
      `Please set ${envKey} in your environment variables.`,
    );
  }

  return priceId;
}

