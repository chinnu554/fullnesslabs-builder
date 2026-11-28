import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Eye,
  FileEdit,
  FolderKanban,
  Globe,
  LayoutTemplate,
  Plus,
} from 'lucide-react';
import { getPortfolioUrl } from '../../constants/config';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolio } from '../../hooks/usePortfolio';
import { analyticsService } from '../../services/analytics.service';
import { formatDate } from '../../utils/formatters';
import CreatePortfolioModal from '../../components/dashboard/CreatePortfolioModal';
import Button from '../../components/ui/Button';
import { Badge, Card, Skeleton } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/Modal';

export function Dashboard() {
  const { user } = useAuth();
  const { portfolio, projects, isLoading, error, reloadPortfolio } = usePortfolio();
  const [analyticsOverview, setAnalyticsOverview] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAnalytics() {
      if (!portfolio) {
        setAnalyticsOverview(null);
        return;
      }
      try {
        const overview = await analyticsService.getOverview();
        if (active) setAnalyticsOverview(overview);
      } catch {
        // Non-blocking on overview
      }
    }
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [portfolio]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-heading text-lg font-semibold text-text-primary">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-text-secondary">{error.message}</p>
        <Button className="mt-4" onClick={reloadPortfolio}>
          Retry
        </Button>
      </Card>
    );
  }

  if (!portfolio) {
    return (
      <>
        <div className="space-y-6">
          <div>
            <h1 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
              Welcome, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Create your portfolio to claim your personalized fullnesslabs.online subdomain.
            </p>
          </div>

          <EmptyState
            icon={Globe}
            title="You haven't created a portfolio yet"
            description="Set up your subdomain, add your projects and experience, choose a template, and publish in minutes."
            action={
              <Button size="lg" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Portfolio
              </Button>
            }
          />
        </div>

        <CreatePortfolioModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      </>
    );
  }

  const portfolioUrl = getPortfolioUrl(portfolio.username);
  const checklist = [
    {
      label: 'Create portfolio & claim subdomain',
      done: Boolean(portfolio.username),
      to: '/dashboard/portfolio',
    },
    {
      label: 'Add your name & bio',
      done: Boolean(portfolio.personalInfo?.name && portfolio.personalInfo?.bio),
      to: '/dashboard/portfolio',
    },
    {
      label: 'Select a portfolio template',
      done: Boolean(portfolio.templateId),
      to: '/dashboard/templates',
    },
    {
      label: 'Add at least one project',
      done: projects.length > 0,
      to: '/dashboard/projects',
    },
    {
      label: 'Publish your portfolio live',
      done: portfolio.status === 'published',
      to: '/dashboard/publish',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Manage your portfolio, projects, and live subdomain from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/dashboard/portfolio">
            <Button variant="secondary" size="sm">
              <FileEdit className="h-4 w-4" />
              Edit Portfolio
            </Button>
          </Link>
          <Link to="/dashboard/preview" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" />
              Preview Portfolio
            </Button>
          </Link>
          <Link to="/dashboard/publish">
            <Button size="sm">
              <Globe className="h-4 w-4" />
              {portfolio.status === 'published' ? 'Manage Publish' : 'Publish Portfolio'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs font-medium text-text-secondary">Publishing Status</p>
          <div className="mt-2 flex items-center justify-between">
            <Badge variant={portfolio.status === 'published' ? 'success' : 'default'}>
              {portfolio.status}
            </Badge>
            <span className="text-xs text-text-secondary">
              Updated {formatDate(portfolio.updatedAt)}
            </span>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-medium text-text-secondary">Portfolio URL</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <a
              href={portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="truncate text-sm font-medium text-accent-primary hover:underline"
            >
              {portfolio.username}.fullnesslabs.online
            </a>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-text-secondary" />
          </div>
        </Card>

        <Card>
          <p className="text-xs font-medium text-text-secondary">Selected Template</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="font-heading text-lg font-semibold text-text-primary">
              {portfolio.templateId?.name || 'Not selected'}
            </p>
            <Link to="/dashboard/templates" className="text-xs text-accent-primary hover:underline">
              Change
            </Link>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-medium text-text-secondary">Total Views & Projects</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-heading text-2xl font-bold text-text-primary">
              {analyticsOverview?.totalViews ?? 0}
              <span className="ml-1.5 text-xs font-normal text-text-secondary">views</span>
            </p>
            <span className="text-xs text-text-secondary">{projects.length} projects</span>
          </div>
        </Card>
      </div>

      {/* Checklist & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-heading text-lg font-semibold text-text-primary">
            Getting Started Checklist
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Complete these steps to make your portfolio ready for recruiters and clients.
          </p>
          <div className="mt-5 space-y-3">
            {checklist.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 transition-colors hover:border-zinc-700"
              >
                <span className="flex items-center gap-3 text-sm">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-zinc-500" />
                  )}
                  <span className={item.done ? 'text-text-secondary line-through' : 'text-text-primary'}>
                    {item.label}
                  </span>
                </span>
                <span className="text-xs font-medium text-accent-primary">
                  {item.done ? 'Done' : 'Open'}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-text-primary">Quick Actions</h2>
          <Link to="/dashboard/portfolio" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <FileEdit className="h-4 w-4 text-accent-primary" />
              Edit Portfolio Details
            </Button>
          </Link>
          <Link to="/dashboard/projects" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <FolderKanban className="h-4 w-4 text-accent-primary" />
              Manage Projects ({projects.length})
            </Button>
          </Link>
          <Link to="/dashboard/templates" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <LayoutTemplate className="h-4 w-4 text-accent-primary" />
              Change Template
            </Button>
          </Link>
          <Link to="/dashboard/publish" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <Globe className="h-4 w-4 text-accent-primary" />
              Publishing & Domain
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
