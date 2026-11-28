import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ExternalLink, Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePortfolio } from '../hooks/usePortfolio';
import { getPortfolioUrl } from '../constants/config';
import DashboardSidebar from '../components/navigation/DashboardSidebar';
import { Badge } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { SEO } from '../components/common/SEO';

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { user } = useAuth();
  const { portfolio } = usePortfolio();

  const liveUrl = portfolio?.username ? getPortfolioUrl(portfolio.username) : null;

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      <SEO title="Dashboard — Fullness Labs" noIndex />
      <DashboardSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-bg-primary/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-lg border border-border-subtle p-2 text-text-secondary hover:text-text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm text-text-secondary">
              Signed in as <span className="font-medium text-text-primary">{user?.name}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {portfolio && (
              <Badge variant={portfolio.status === 'published' ? 'success' : 'default'}>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    portfolio.status === 'published' ? 'bg-status-success' : 'bg-zinc-400'
                  }`}
                />
                {portfolio.status}
              </Badge>
            )}
            {liveUrl && portfolio?.status === 'published' && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-card px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-accent-primary/50 sm:inline-flex"
              >
                {portfolio.username}.fullnesslabs.online
                <ExternalLink className="h-3.5 w-3.5 text-accent-primary" />
              </a>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Fullness Labs Help"
        description="Quick guide to building and publishing your portfolio."
      >
        <div className="space-y-4 text-sm text-text-secondary">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <h4 className="font-medium text-text-primary">1. Customize your portfolio</h4>
            <p className="mt-1">
              Open <Link to="/dashboard/portfolio" onClick={() => setHelpOpen(false)} className="text-accent-primary underline">My Portfolio</Link> to update your personal bio, skills, education, experience, and social links with live preview.
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <h4 className="font-medium text-text-primary">2. Choose a template & add projects</h4>
            <p className="mt-1">
              Pick from Modern Dark, Minimal Light, or Developer Pro, and showcase your projects with GitHub and live demo URLs.
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <h4 className="font-medium text-text-primary">3. Publish instantly</h4>
            <p className="mt-1">
              Publish from the Publish page to go live at <span className="text-text-primary">username.fullnesslabs.online</span>. Need support? Email <a href="mailto:support@fullnesslabs.online" className="text-accent-primary underline">support@fullnesslabs.online</a>.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default DashboardLayout;
