import { Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';

interface Plan {
  key: 'starter' | 'core' | 'scale';
  name: string;
  priceEur: number | null;
  features: string[];
  highlighted?: boolean;
}

const PLANS: Plan[] = [
  {
    key: 'starter',
    name: 'Starter',
    priceEur: null,
    features: [
      '30 Tage Trial',
      'Bis 3 aktive Kandidaten',
      'Keine Rechnungsfunktion',
      'Kein Vertragsgenerator',
    ],
  },
  {
    key: 'core',
    name: 'Core',
    priceEur: 149,
    features: ['Bis 25 aktive Kandidaten', 'Rechnungs-CRM', 'Standard-Timeline'],
    highlighted: true,
  },
  {
    key: 'scale',
    name: 'Scale',
    priceEur: 299,
    features: ['Unbegrenzte Kandidaten', 'Vertragsgenerator', 'Priority-Support'],
  },
];

function PlanCard({ plan }: { plan: Plan }) {
  const { t } = useLocale();

  return (
    <Card className={plan.highlighted ? 'border-primary shadow-md' : undefined}>
      <CardHeader>
        <CardTitle>{plan.name}</CardTitle>
        <CardDescription>
          {plan.priceEur === null ? (
            <span className="text-2xl font-semibold text-foreground">{t('pricing.free')}</span>
          ) : (
            <span className="text-2xl font-semibold text-foreground">
              {plan.priceEur} €<span className="text-sm font-normal text-muted-foreground">{t('pricing.perMonth')}</span>
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
        {/* Agenturen registrieren sich nicht selbst (RA-8042, siehe
            CLAUDE.md) — Onboarding läuft über den Operator, daher Kontakt
            statt Self-Signup-Link. */}
        <a href={`mailto:kontakt@filnurse.example?subject=${encodeURIComponent(`Interesse am ${plan.name}-Plan`)}`}>
          <Button className="w-full" variant={plan.highlighted ? 'default' : 'outline'}>
            {t('pricing.cta')}
          </Button>
        </a>
      </CardContent>
    </Card>
  );
}

export function PricingPage() {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold text-foreground">{t('pricing.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('pricing.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard key={plan.key} plan={plan} />
        ))}
      </div>
    </main>
  );
}
