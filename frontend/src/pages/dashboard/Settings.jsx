import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, LogOut, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { ENV, getPortfolioUrl } from '../../constants/config';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolio } from '../../hooks/usePortfolio';
import { extractApiError } from '../../utils/formatters';
import { usernameSchema } from '../../utils/validators';
import Button from '../../components/ui/Button';
import { Badge, Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { portfolio, updatePortfolio, deletePortfolio } = usePortfolio();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [username, setUsername] = useState(portfolio?.username || '');
  const [usernameError, setUsernameError] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);

  const [deletePortfolioOpen, setDeletePortfolioOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deletingPortfolio, setDeletingPortfolio] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    setSavingProfile(true);
    try {
      await updateUser({ name: name.trim() });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile').message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUsernameSave = async (e) => {
    e.preventDefault();
    setUsernameError('');
    const parsed = usernameSchema.safeParse(username);
    if (!parsed.success) {
      setUsernameError(parsed.error.issues[0]?.message || 'Invalid username');
      return;
    }

    setSavingUsername(true);
    try {
      await updatePortfolio({ username: parsed.data });
      toast.success('Subdomain username updated');
    } catch (err) {
      const msg = extractApiError(err, 'Failed to update username').message;
      setUsernameError(msg);
      toast.error(msg);
    } finally {
      setSavingUsername(false);
    }
  };

  const handleDeletePortfolio = async () => {
    if (!portfolio || confirmText !== portfolio.username) return;
    setDeletingPortfolio(true);
    try {
      await deletePortfolio();
      toast.success('Portfolio deleted');
      setDeletePortfolioOpen(false);
      setConfirmText('');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete portfolio').message);
    } finally {
      setDeletingPortfolio(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your profile, subdomain settings, and session security.
        </p>
      </div>

      {/* Profile */}
      <Card>
        <h2 className="font-heading text-lg font-semibold text-text-primary">Profile</h2>
        <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
          <Input
            id="settings-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="settings-email"
            label="Email Address"
            value={user?.email || ''}
            disabled
            hint="Email changes are not enabled on PATCH /api/v1/users/me yet."
          />
          <Button type="submit" isLoading={savingProfile}>
            Save Profile
          </Button>
        </form>
      </Card>

      {/* Portfolio Settings */}
      {portfolio && (
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-text-primary">Portfolio</h2>
            <Badge variant={portfolio.status === 'published' ? 'success' : 'default'}>
              {portfolio.status}
            </Badge>
          </div>
          <form onSubmit={handleUsernameSave} className="mt-4 space-y-4">
            <Input
              id="settings-username"
              label="Subdomain Username"
              value={username}
              error={usernameError}
              hint={`Live address: ${getPortfolioUrl(username || portfolio.username)}`}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" isLoading={savingUsername}>
                Update Username
              </Button>
              <Link to="/dashboard/publish">
                <Button variant="secondary" type="button">
                  Manage Publishing
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      )}

      {/* Account */}
      <Card className="space-y-4">
        <h2 className="font-heading text-lg font-semibold text-text-primary">Account</h2>
        <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-bg-secondary p-3.5 text-xs text-text-secondary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Password change endpoint is not yet implemented on the backend API. Use logout to revoke
            your active refresh session.
          </span>
        </div>
        <Button variant="secondary" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Sign Out of Current Session
        </Button>
      </Card>

      {/* Danger Zone */}
      <Card className="space-y-4 border-status-error/30">
        <h2 className="font-heading text-lg font-semibold text-status-error">Danger Zone</h2>

        {portfolio && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <div>
              <p className="text-sm font-medium text-text-primary">Delete Portfolio</p>
              <p className="text-xs text-text-secondary">
                Permanently deletes your portfolio, projects, analytics, and {portfolio.username}.
                {ENV.MAIN_DOMAIN} subdomain.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeletePortfolioOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete Portfolio
            </Button>
          </div>
        )}

        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 text-xs text-text-secondary">
          Account deletion (<code>DELETE /api/v1/users/me</code>) is not yet available in the
          backend API. Contact{' '}
          <a href="mailto:support@fullnesslabs.online" className="text-accent-primary underline">
            support@fullnesslabs.online
          </a>{' '}
          for full account removal.
        </div>
      </Card>

      <Modal
        isOpen={deletePortfolioOpen}
        onClose={() => setDeletePortfolioOpen(false)}
        title="Confirm Portfolio Deletion"
        description={`Type "${portfolio?.username}" to confirm permanent deletion of your portfolio and all projects.`}
      >
        <div className="space-y-4">
          <Input
            id="confirm-delete-portfolio"
            placeholder={portfolio?.username}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeletePortfolioOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirmText !== portfolio?.username}
              isLoading={deletingPortfolio}
              onClick={handleDeletePortfolio}
            >
              Permanently Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Settings;
