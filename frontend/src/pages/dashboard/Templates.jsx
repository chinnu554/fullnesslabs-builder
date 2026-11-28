import { useState } from 'react';
import { Check, LayoutTemplate, Monitor, Smartphone, Tablet } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../hooks/usePortfolio';
import { extractApiError } from '../../utils/formatters';
import CreatePortfolioModal from '../../components/dashboard/CreatePortfolioModal';
import { PortfolioRenderer, SAMPLE_PORTFOLIO } from '../../components/portfolio/PortfolioRenderer';
import Button from '../../components/ui/Button';
import { Badge, Card, Skeleton } from '../../components/ui/Card';
import { EmptyState, Modal } from '../../components/ui/Modal';

export function DashboardTemplates() {
  const { portfolio, projects, templates, isLoading, selectTemplate } = usePortfolio();
  const [selectingId, setSelectingId] = useState(null);
  const [previewSlug, setPreviewSlug] = useState(null);
  const [viewport, setViewport] = useState('desktop');
  const [createOpen, setCreateOpen] = useState(false);

  const selectedTemplateId = portfolio?.templateId?._id || portfolio?.templateId;

  const handleSelect = async (templateId) => {
    if (!portfolio) {
      setCreateOpen(true);
      return;
    }

    setSelectingId(templateId);
    try {
      await selectTemplate(templateId);
      toast.success('Template updated! Your portfolio content was preserved.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to switch template').message);
    } finally {
      setSelectingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  const previewTargetPortfolio = portfolio ? { ...portfolio, projects } : SAMPLE_PORTFOLIO;
  const previewWidthClass =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-primary">Templates</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Switch templates anytime. Your personal info, skills, and projects remain intact.
        </p>
      </div>

      {!portfolio && (
        <EmptyState
          icon={LayoutTemplate}
          title="No portfolio created yet"
          description="Create your portfolio first to apply one of these templates."
          action={<Button onClick={() => setCreateOpen(true)}>Create Portfolio</Button>}
        />
      )}

      {templates.length === 0 ? (
        <Card className="p-8 text-center text-sm text-text-secondary">
          No active templates returned from the backend API. Run the template seed script on the
          backend (`npm run seed`).
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {templates.map((tpl) => {
            const isSelected = selectedTemplateId === tpl._id;
            return (
              <Card
                key={tpl._id}
                className={`flex flex-col justify-between overflow-hidden p-0 ${
                  isSelected ? 'border-accent-primary' : ''
                }`}
              >
                <div>
                  <div className="h-52 overflow-hidden border-b border-border-subtle">
                    <div className="pointer-events-none origin-top-left scale-[0.55] w-[182%]">
                      <PortfolioRenderer
                        portfolio={previewTargetPortfolio}
                        templateSlug={tpl.slug}
                      />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading text-lg font-semibold text-text-primary">
                        {tpl.name}
                      </h2>
                      {isSelected ? (
                        <Badge variant="success">
                          <Check className="h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge>{tpl.category || 'portfolio'}</Badge>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-text-secondary">{tpl.description}</p>
                  </div>
                </div>

                <div className="flex gap-2 border-t border-border-subtle px-5 py-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => setPreviewSlug(tpl.slug)}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={isSelected}
                    isLoading={selectingId === tpl._id}
                    onClick={() => handleSelect(tpl._id)}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(previewSlug)}
        onClose={() => setPreviewSlug(null)}
        title={`Live Preview: ${templates.find((t) => t.slug === previewSlug)?.name || previewSlug}`}
        maxWidth="max-w-5xl"
      >
        <div className="mb-4 flex items-center justify-between">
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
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
        </div>

        <div className="max-h-[70vh] overflow-auto rounded-xl border border-border-subtle bg-bg-primary p-3">
          <div className={`mx-auto overflow-hidden rounded-lg border border-border-subtle transition-all ${previewWidthClass}`}>
            <PortfolioRenderer portfolio={previewTargetPortfolio} templateSlug={previewSlug} />
          </div>
        </div>
      </Modal>

      <CreatePortfolioModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

export default DashboardTemplates;
