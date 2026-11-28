import { Link } from 'react-router-dom';
import {
  BarChart3,
  Globe,
  Layers,
  LayoutTemplate,
  Lock,
  Search,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const FEATURE_GROUPS = [
  {
    icon: Sparkles,
    title: 'Visual Multi-Section Editor',
    description:
      'Edit personal info, categorized skills, education history, work experience, projects, and SEO metadata with debounced autosave and instant preview.',
  },
  {
    icon: LayoutTemplate,
    title: 'Decoupled Template Engine',
    description:
      'Switch between Modern Dark, Minimal Light, and Developer Pro without re-entering a single line of content.',
  },
  {
    icon: Globe,
    title: 'Automatic Subdomains',
    description:
      'Every published portfolio goes live at username.fullnesslabs.online with zero manual DNS setup.',
  },
  {
    icon: Smartphone,
    title: 'Responsive Device Previews',
    description:
      'Inspect desktop, tablet, and mobile layouts directly inside the dashboard before hitting publish.',
  },
  {
    icon: Search,
    title: 'Server-Rendered SEO',
    description:
      'Public portfolios render with dedicated SEO titles, meta descriptions, and Open Graph metadata.',
  },
  {
    icon: BarChart3,
    title: 'Privacy-Friendly Analytics',
    description:
      'Track daily portfolio views and referral sources while excluding bot crawlers and your own owner previews.',
  },
  {
    icon: Layers,
    title: 'Project Showcase & Media',
    description:
      'Upload optimized profile and project imagery via Cloudinary with ordered project cards and demo links.',
  },
  {
    icon: Lock,
    title: 'Secure by Design',
    description:
      'HTTP-only cookie sessions, CSRF protection, strict tenant isolation, and zero user-executed scripts.',
  },
];

export function Features() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SEO
        title="Features — Fullness Labs"
        description="Explore the Fullness Labs no-code portfolio builder, live preview, subdomain hosting, and analytics."
      />
      <div className="max-w-2xl">
        <h1 className="font-heading text-4xl font-bold text-text-primary">
          Built for clarity, speed, and ownership
        </h1>
        <p className="mt-4 text-base text-text-secondary">
          Fullness Labs gives developers and professionals a streamlined workflow from draft to a
          fast, SEO-ready portfolio on their own subdomain.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURE_GROUPS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-primary/15 text-accent-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-text-primary">{item.title}</h2>
              <p className="text-sm leading-relaxed text-text-secondary">{item.description}</p>
            </Card>
          );
        })}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-card p-8">
        <div>
          <h2 className="font-heading text-2xl font-bold text-text-primary">
            Ready to launch your subdomain?
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Claim your username on fullnesslabs.online in under two minutes.
          </p>
        </div>
        <Link to="/register">
          <Button size="lg">Get Started Free</Button>
        </Link>
      </div>
    </div>
  );
}

export default Features;
