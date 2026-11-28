import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Rocket,
  ShieldOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../hooks/usePortfolio';
import { portfolioService } from '../../services/portfolio.service';
import { extractApiError, formatDate } from '../../utils/formatters';
import CreatePortfolioModal from '../../components/dashboard/CreatePortfolioModal';
import Button from '../../components/ui/Button';
import { Badge, Card, Skeleton } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/Modal';

export function Publish() {
  const { portfolio, isLoading, publish, unpublish } = usePortfolio();
  const [statusData, setStatusData] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const loadStatus = useCallback(async () => {
    if (!portfolio) return;
    setLoadingStatus(true);
    try {
      const data = await portfolioService.getPublishingStatus();
      setStatusData(data);
    } catch {
      // Fall back to portfolio context
    } finally {
      setLoadingStatus(false);
    }
  }, [portfolio]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handlePublish = async () => {
    setSubmitting(true);
    try {
      const result = await publish();
      setStatusData((prev) => ({
        ...(prev || {}),
        ...result,
        isReadyToPublish: true,
        missingRequirements: [],
      }));
      toast.success('Portfolio published live!');
    } catch (err) {
      const apiErr = extractApiError(err, 'Failed to publish portfolio');
      toast.error(apiErr.message);
      await loadStatus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnpublish = async () => {
    setSubmitting(true);
    try {
      const result = await unpublish();
      setStatusData((prev) => ({
        ...(prev || {}),
        ...result,
      }));
      toast.success('Portfolio unpublished. Public access disabled.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to unpublish portfolio').message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!statusData?.url) return;
    try {
      await navigator.clipboard.writeText(statusData.url);
      setCopied(true);
      toast.success('Portfolio URL copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy URL');
    }
  };

  if (isLoading || loadingStatus) {
    return <Skeleton className="h-80" />;
  }

  if (!portfolio) {
    return (
      <>
        <EmptyState
          icon={Globe}
          title="No portfolio created yet"
          description="Create your portfolio first to assign your subdomain and publish."
          action={<Button onClick={() => setCreateOpen(true)}>Create Portfolio</Button>}
        />
        <CreatePortfolioModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      </>
    );
  }

  const currentStatus = statusData?.status || portfolio.status;
  const isPublished = currentStatus === 'published';
  const liveUrl = statusData?.url || `https://${portfolio.username}.fullnesslabs.online`;
  const missing = statusData?.missingRequirements || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-primary">Publish Portfolio</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Control live public visibility on your personal subdomain.
        </p>
      </div>

      <Card className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-lg font-semibold text-text-primary">
                {portfolio.username}.fullnesslabs.online
              </h2>
              <Badge variant={isPublished ? 'success' : 'default'}>{currentStatus}</Badge>
            </div>
            <p className="text-xs text-text-secondary">
              Template: <span className="text-text-primary">{portfolio.templateId?.name || 'None selected'}</span>
              {portfolio.publishedAt && ` · Last published ${formatDate(portfolio.publishedAt)}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/dashboard/preview" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4" />
                Preview
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 text-status-success" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy URL'}
            </Button>
            {isPublished && (
              <a href={liveUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm">
                  <ExternalLink className="h-4 w-4" />
                  Open Live Site
                </Button>
              </a>
            )}
          </div>
        </div>

        {missing.length > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-300">
              <AlertCircle className="h-4 w-4" />
              Complete these items before publishing:
            </div>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-amber-200">
              {missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4">
          <div>
            <p className="text-sm font-medium text-text-primary">
              {isPublished
                ? 'Your portfolio is live and publicly accessible.'
                : 'Your portfolio is currently private.'}
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              {isPublished
                ? 'Unpublishing immediately revokes public access at your subdomain.'
                : 'Publishing makes your portfolio visible at your fullnesslabs.online subdomain.'}
            </p>
          </div>

          {isPublished ? (
            <Button variant="danger" isLoading={submitting} onClick={handleUnpublish}>
              <ShieldOff className="h-4 w-4" />
              Unpublish
            </Button>
          ) : (
            <Button
              isLoading={submitting}
              disabled={missing.length > 0}
              onClick={handlePublish}
            >
              <Rocket className="h-4 w-4" />
              Publish Portfolio
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default Publish;
