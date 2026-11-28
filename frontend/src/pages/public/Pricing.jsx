import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Badge, Card } from '../../components/ui/Card';

const PLANS = [
  {
    name: 'Starter',
    price: '$0',
    period: 'forever',
    description: 'Everything needed to build and publish your personal portfolio.',
    features: [
      '1 published portfolio',
      'Personalized username.fullnesslabs.online subdomain',
      'Access to Modern Dark, Minimal Light & Developer Pro',
      'Unlimited projects & categorized skills',
      'Basic daily visitor analytics',
      'SEO title & meta description controls',
    ],
    cta: 'Start Free',
    to: '/register',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/ month (Coming Soon)',
    description: 'Designed for creators and professionals scaling their personal brand.',
    features: [
      'Everything in Starter',
      'Custom domain mapping (yourname.com)',
      'Advanced referrer & geography analytics',
      'Priority media storage quota',
      'Multiple portfolio profiles',
    ],
    cta: 'Join Waitlist via Account',
    to: '/register',
    highlighted: true,
    badge: 'Roadmap',
  },
];

export function Pricing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <SEO
        title="Pricing — Fullness Labs"
        description="Simple, transparent plans for building and hosting your portfolio on fullnesslabs.online."
      />
      <div className="text-center">
        <h1 className="font-heading text-4xl font-bold text-text-primary">
          Simple, transparent pricing
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-text-secondary">
          Start free with a personalized subdomain and full template access. Pro billing will be
          introduced later with custom domain support.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={`flex flex-col justify-between p-7 ${
              plan.highlighted ? 'border-accent-primary/60' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-text-primary">{plan.name}</h2>
                {plan.badge && <Badge variant="accent">{plan.badge}</Badge>}
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-heading text-4xl font-bold text-text-primary">
                  {plan.price}
                </span>
                <span className="text-sm text-text-secondary">{plan.period}</span>
              </div>
              <p className="mt-3 text-sm text-text-secondary">{plan.description}</p>

              <ul className="mt-6 space-y-3 border-t border-border-subtle pt-6 text-sm text-text-secondary">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <Link to={plan.to}>
                <Button
                  variant={plan.highlighted ? 'secondary' : 'primary'}
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Pricing;
