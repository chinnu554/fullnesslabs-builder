import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Badge, Card, Skeleton } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { PortfolioRenderer, SAMPLE_PORTFOLIO } from '../../components/portfolio/PortfolioRenderer';
import { templateService } from '../../services/template.service';
import { extractApiError } from '../../utils/formatters';

const FALLBACK_TEMPLATES = [
  {
    slug: 'modern-dark',
    name: 'Modern Dark',
    description: 'Sleek dark-themed portfolio layout with high-contrast typography and project showcase cards.',
    category: 'creative',
  },
  {
    slug: 'minimal-light',
    name: 'Minimal Light',
    description: 'Clean, whitespace-focused light theme designed for readability and timeless presentation.',
    category: 'minimal',
  },
  {
    slug: 'developer-pro',
    name: 'Developer Pro',
    description: 'Engineering-focused layout highlighting technical stack, GitHub repositories, and live demos.',
    category: 'developer',
  },
];

export function Templates() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [previewSlug, setPreviewSlug] = useState(() => searchParams.get('preview') || null);
  const [viewport, setViewport] = useState('desktop');

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setApiError(null);
      try {
        const list = await templateService.list();
        if (active) {
          setTemplates(list.length > 0 ? list : FALLBACK_TEMPLATES);
        }
      } catch (err) {
        if (active) {
          setApiError(extractApiError(err, 'Unable to load templates from API').message);
          setTemplates(FALLBACK_TEMPLATES);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const openPreview = (slug) => {
    setPreviewSlug(slug);
    setSearchParams({ preview: slug });
  };

  const closePreview = () => {
    setPreviewSlug(null);
    setSearchParams({});
  };

  const previewWidthClass =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SEO
        title="Templates — Fullness Labs"
        description="Preview Modern Dark, Minimal Light, and Developer Pro portfolio templates."
      />
      <div className="max-w-2xl">
        <h1 className="font-heading text-4xl font-bold text-text-primary">Portfolio Templates</h1>
        <p className="mt-3 text-text-secondary">
          Every template is responsive, SEO-ready, and decoupled from your portfolio content so you
          can switch anytime.
        </p>
      </div>

      {apiError && (
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          {apiError} Showing built-in template previews.
        </div>
      )}

      {isLoading ? (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {templates.map((tpl) => (
            <Card key={tpl.slug} className="flex flex-col justify-between overflow-hidden p-0">
              <div>
                <div className="h-52 overflow-hidden border-b border-border-subtle">
                  <div className="pointer-events-none origin-top-left scale-[0.55] w-[182%]">
                    <PortfolioRenderer portfolio={SAMPLE_PORTFOLIO} templateSlug={tpl.slug} />
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-lg font-semibold text-text-primary">
                      {tpl.name}
                    </h2>
                    <Badge>{tpl.category || 'portfolio'}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-text-secondary">{tpl.description}</p>
                </div>
              </div>
              <div className="flex gap-2 border-t border-border-subtle px-5 py-4">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => openPreview(tpl.slug)}
                >
                  Preview
                </Button>
                <Link to="/dashboard/templates" className="flex-1">
                  <Button size="sm" className="w-full">
                    Use Template
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(previewSlug)}
        onClose={closePreview}
        title={`Template Preview: ${templates.find((t) => t.slug === previewSlug)?.name || previewSlug}`}
        maxWidth="max-w-5xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-border-subtle bg-bg-secondary p-1">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewport(mode.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewport === mode.id
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              );
            })}
          </div>
          <Link to="/register">
            <Button size="sm">Use This Template</Button>
          </Link>
        </div>

        <div className="max-h-[70vh] overflow-auto rounded-xl border border-border-subtle bg-bg-primary p-3">
          <div className={`mx-auto overflow-hidden rounded-lg border border-border-subtle transition-all ${previewWidthClass}`}>
            <PortfolioRenderer portfolio={SAMPLE_PORTFOLIO} templateSlug={previewSlug} />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Templates;
