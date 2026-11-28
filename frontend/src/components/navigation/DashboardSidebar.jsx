import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileEdit,
  FolderKanban,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { Logo } from '../common/SEO';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Portfolio', to: '/dashboard/portfolio', icon: FileEdit },
  { label: 'Projects', to: '/dashboard/projects', icon: FolderKanban },
  { label: 'Templates', to: '/dashboard/templates', icon: LayoutTemplate },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Publish', to: '/dashboard/publish', icon: Globe },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
];

export function DashboardSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenHelp,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out successfully');
      navigate('/login');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-bg-secondary p-3">
      <div>
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          {(!collapsed || isMobile) && <Logo />}
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-text-secondary hover:bg-bg-card hover:text-text-primary"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-lg border border-border-subtle p-1.5 text-text-secondary hover:bg-bg-card hover:text-text-primary"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav className="space-y-1" aria-label="Dashboard navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={isMobile ? onCloseMobile : undefined}
                title={collapsed && !isMobile ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-primary/15 text-accent-primary border border-accent-primary/30'
                      : 'text-text-secondary hover:bg-bg-card hover:text-text-primary border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-border-subtle pt-3">
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            onOpenHelp();
          }}
          title={collapsed && !isMobile ? 'Help' : undefined}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Help</span>}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-status-error transition-colors hover:bg-status-error/10"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-border-subtle transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-72 border-r border-border-subtle bg-bg-secondary">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

export default DashboardSidebar;
