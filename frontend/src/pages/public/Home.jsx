import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Layers,
  LayoutTemplate,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Badge, Card } from '../../components/ui/Card';
import { PortfolioRenderer, SAMPLE_PORTFOLIO } from '../../components/portfolio/PortfolioRenderer';

const FEATURES = [
  { icon: Sparkles, title: 'No-code portfolio builder', desc: 'Structure your bio, skills, education, and experience with clean guided forms.' },
  { icon: LayoutTemplate, title: 'Professional templates', desc: 'Switch between Modern Dark, Minimal Light, and Developer Pro without losing data.' },
  { icon: Layers, title: 'Customizable portfolio', desc: 'Organize categorized skills, career timelines, and social profiles effortlessly.' },
  { icon: Zap, title: 'Instant publishing', desc: 'Go live in one click with immediate cache invalidation and zero build pipelines.' },
  { icon: Globe, title: 'Personalized subdomains', desc: 'Claim your own username.fullnesslabs.online address automatically.' },
  { icon: Smartphone, title: 'Mobile-responsive designs', desc: 'Every template adapts cleanly across mobile, tablet, and desktop screens.' },
  { icon: Search, title: 'SEO-friendly portfolios', desc: 'Customize page titles and meta descriptions for clean social and search previews.' },
  { icon: ShieldCheck, title: 'Easy project management', desc: 'Upload project thumbnails, tag technologies, and reorder showcases anytime.' },
];

const STEPS = [
  { step: '01', title: 'Create your account', desc: 'Sign up in seconds and claim your unique username.fullnesslabs.online subdomain.' },
  { step: '02', title: 'Customize your portfolio', desc: 'Add your experience, skills, projects, and pick your favorite template with live preview.' },
  { step: '03', title: 'Publish your website', desc: 'Hit publish once and share your live portfolio link with recruiters and clients.' },
];

const TEMPLATE_CARDS = [
  {
    name: 'Modern Dark',
    slug: 'modern-dark',
    description: 'High-contrast dark aesthetic built for modern software engineers and creators.',
  },
  {
    name: 'Minimal Light',
    slug: 'minimal-light',
    description: 'Clean editorial layout focused on readability, whitespace, and clarity.',
  },
  {
    name: 'Developer Pro',
    slug: 'developer-pro',
    description: 'Technical showcase emphasizing repositories, stack matrices, and build logs.',
  },
];

export function Home() {
  return (
    <>
      <SEO />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border-subtle">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <Badge variant="accent">
                <Globe className="h-3.5 w-3.5" />
                Live on username.fullnesslabs.online
              </Badge>

              <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
                Your Portfolio. Your Identity. Your Own Domain.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                Build a professional portfolio in minutes. Showcase your skills, projects, and
                experience with a beautiful website hosted on your own personalized subdomain.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/register">
                  <Button size="lg">
                    Create Your Portfolio
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/templates">
                  <Button variant="secondary" size="lg">
                    Explore Templates
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  No coding or hosting setup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  Instant subdomain provisioning
                </span>
              </div>
            </motion.div>

            {/* Realistic Live Portfolio Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border-subtle bg-bg-secondary px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                </div>
                <div className="rounded-md border border-border-subtle bg-bg-primary px-3 py-1 text-xs font-medium text-text-secondary">
                  eswar.fullnesslabs.online
                </div>
                <span className="text-[11px] font-medium text-status-success">Published</span>
              </div>
              <div className="max-h-[430px] overflow-y-auto">
                <div className="origin-top scale-[0.88] sm:scale-100">
                  <PortfolioRenderer portfolio={SAMPLE_PORTFOLIO} templateSlug="modern-dark" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border-subtle py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-bold text-text-primary">
              Everything you need to ship your personal site
            </h2>
            <p className="mt-3 text-text-secondary">
              Engineered for developers, designers, and builders who want full control over their
              story without managing servers or DNS.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="transition-colors hover:border-zinc-700">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-primary/15 text-accent-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-base font-semibold text-text-primary">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{feat.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-border-subtle bg-bg-secondary/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold text-text-primary">How it works</h2>
            <p className="mt-3 text-text-secondary">From signup to live portfolio in three steps.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <Card key={item.step} className="relative">
                <span className="font-heading text-xs font-bold tracking-widest text-accent-primary">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 font-heading text-xl font-semibold text-text-primary">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Template Showcase */}
      <section className="border-b border-border-subtle py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-bold text-text-primary">
                Crafted portfolio templates
              </h2>
              <p className="mt-2 text-text-secondary">
                Switch templates anytime. Your projects, skills, and bio stay intact.
              </p>
            </div>
            <Link to="/templates">
              <Button variant="outline">View all templates</Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TEMPLATE_CARDS.map((tpl) => (
              <Card key={tpl.slug} className="flex flex-col justify-between overflow-hidden p-0">
                <div>
                  <div className="h-48 overflow-hidden border-b border-border-subtle">
                    <div className="pointer-events-none origin-top-left scale-[0.55] w-[182%]">
                      <PortfolioRenderer portfolio={SAMPLE_PORTFOLIO} templateSlug={tpl.slug} />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-lg font-semibold text-text-primary">
                      {tpl.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-text-secondary">{tpl.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-border-subtle px-5 py-4">
                  <Link to={`/templates?preview=${tpl.slug}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      Preview
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button size="sm" className="w-full">
                      Use Template
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Card className="p-8 sm:p-12">
            <h2 className="font-heading text-3xl font-bold text-text-primary">
              Start building free today
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-text-secondary sm:text-base">
              Create your portfolio, test every template in live preview, and publish to your
              personal subdomain at no cost.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/register">
                <Button size="lg">Create Your Portfolio</Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" size="lg">
                  View Plans
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}

export default Home;
