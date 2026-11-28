import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Eye,
  FolderKanban,
  Loader2,
  Plus,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useDebounce } from '../../hooks/useDebounce';
import { usePortfolio } from '../../hooks/usePortfolio';
import { extractApiError } from '../../utils/formatters';
import CreatePortfolioModal from '../../components/dashboard/CreatePortfolioModal';
import EducationSection from '../../components/forms/EducationSection';
import ExperienceSection from '../../components/forms/ExperienceSection';
import PersonalInfoSection from '../../components/forms/PersonalInfoSection';
import SkillsSection from '../../components/forms/SkillsSection';
import { SeoSection, SocialLinksSection } from '../../components/forms/SocialSeoSection';
import LivePreviewPane from '../../components/portfolio/LivePreviewPane';
import Button from '../../components/ui/Button';
import { Card, Skeleton } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/Modal';

const SECTIONS = [
  { id: 'personal', label: 'Personal Info' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'social', label: 'Social Links' },
  { id: 'seo', label: 'SEO' },
];

function buildEditableSnapshot(portfolio) {
  return {
    personalInfo: {
      name: portfolio?.personalInfo?.name || '',
      occupation: portfolio?.personalInfo?.occupation || '',
      bio: portfolio?.personalInfo?.bio || '',
      profileImage: portfolio?.personalInfo?.profileImage || '',
      location: portfolio?.personalInfo?.location || '',
      email: portfolio?.personalInfo?.email || '',
      skills: portfolio?.personalInfo?.skills || [],
    },
    socialLinks: {
      github: portfolio?.socialLinks?.github || '',
      linkedin: portfolio?.socialLinks?.linkedin || '',
      instagram: portfolio?.socialLinks?.instagram || '',
      twitter: portfolio?.socialLinks?.twitter || '',
      website: portfolio?.socialLinks?.website || '',
    },
    seo: {
      title: portfolio?.seo?.title || '',
      description: portfolio?.seo?.description || '',
    },
    education: portfolio?.education || [],
    experience: portfolio?.experience || [],
  };
}

export function PortfolioEditor() {
  const { portfolio, projects, isLoading, updatePortfolio } = usePortfolio();
  const [activeSection, setActiveSection] = useState('personal');
  const [mobileTab, setMobileTab] = useState('editor');
  const [createOpen, setCreateOpen] = useState(false);

  const [draft, setDraft] = useState(() => buildEditableSnapshot(portfolio));
  const [saveState, setSaveState] = useState('idle'); // idle | dirty | saving | saved | error
  const [saveError, setSaveError] = useState(null);

  const lastSavedRef = useRef('');
  const portfolioIdRef = useRef(null);

  useEffect(() => {
    if (portfolio && portfolio._id !== portfolioIdRef.current) {
      const snapshot = buildEditableSnapshot(portfolio);
      portfolioIdRef.current = portfolio._id;
      lastSavedRef.current = JSON.stringify(snapshot);
      setDraft(snapshot);
      setSaveState('saved');
    }
  }, [portfolio]);

  const serializedDraft = useMemo(() => JSON.stringify(draft), [draft]);
  const debouncedSerialized = useDebounce(serializedDraft, 1200);

  const isDirty = Boolean(portfolio && serializedDraft !== lastSavedRef.current);

  const persistChanges = useCallback(
    async (payloadToSave, serializedString) => {
      if (!portfolio) return;
      setSaveState('saving');
      setSaveError(null);
      try {
        // Filter out incomplete education/experience entries missing required fields
        const cleanedPayload = {
          ...payloadToSave,
          education: (payloadToSave.education || []).filter(
            (e) => e.institution?.trim() && e.degree?.trim()
          ),
          experience: (payloadToSave.experience || []).filter(
            (e) => e.company?.trim() && e.jobTitle?.trim()
          ),
          personalInfo: {
            ...payloadToSave.personalInfo,
            skills: (payloadToSave.personalInfo?.skills || []).filter((s) => s.name?.trim()),
          },
        };

        await updatePortfolio(cleanedPayload);
        lastSavedRef.current = serializedString;
        setSaveState('saved');
      } catch (err) {
        const apiErr = extractApiError(err, 'Failed to save changes');
        setSaveError(apiErr.message);
        setSaveState('error');
      }
    },
    [portfolio, updatePortfolio]
  );

  // Debounced autosave
  useEffect(() => {
    if (!portfolio || !lastSavedRef.current) return;
    if (debouncedSerialized === lastSavedRef.current) return;

    const parsed = JSON.parse(debouncedSerialized);
    persistChanges(parsed, debouncedSerialized);
  }, [debouncedSerialized, portfolio, persistChanges]);

  // Warn user before leaving with unsaved changes
  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleDraftChange = (updater) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setSaveState('dirty');
      return next;
    });
  };

  const previewPortfolio = useMemo(
    () => ({
      ...(portfolio || {}),
      ...draft,
      projects,
    }),
    [portfolio, draft, projects]
  );

  if (isLoading) {
    return <Skeleton className="h-[600px]" />;
  }

  if (!portfolio) {
    return (
      <>
        <EmptyState
          icon={Plus}
          title="Create your portfolio first"
          description="Set up your subdomain username and display name before opening the portfolio editor."
          action={
            <Button size="lg" onClick={() => setCreateOpen(true)}>
              Create Portfolio
            </Button>
          }
        />
        <CreatePortfolioModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Portfolio Editor</h1>
          <p className="text-xs text-text-secondary">
            Changes sync automatically and preview immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {saveState === 'saving' && (
            <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-primary" />
              Saving...
            </span>
          )}
          {saveState === 'saved' && !isDirty && (
            <span className="inline-flex items-center gap-1.5 text-xs text-status-success">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
          {isDirty && saveState !== 'saving' && saveState !== 'error' && (
            <span className="text-xs text-amber-400">Unsaved changes</span>
          )}
          {saveState === 'error' && (
            <span className="inline-flex items-center gap-1 text-xs text-status-error">
              <AlertTriangle className="h-3.5 w-3.5" />
              {saveError || 'Save failed'}
            </span>
          )}

          <Button
            size="sm"
            variant="secondary"
            isLoading={saveState === 'saving'}
            onClick={async () => {
              await persistChanges(draft, serializedDraft);
              if (saveState !== 'error') toast.success('Portfolio saved');
            }}
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
          <Link to="/dashboard/projects">
            <Button size="sm" variant="outline">
              <FolderKanban className="h-3.5 w-3.5" />
              Projects ({projects.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* Mobile editor/preview switcher */}
      <div className="flex rounded-xl border border-border-subtle bg-bg-secondary p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 rounded-lg py-2 text-xs font-medium ${
            mobileTab === 'editor' ? 'bg-accent-primary text-white' : 'text-text-secondary'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium ${
            mobileTab === 'preview' ? 'bg-accent-primary text-white' : 'text-text-secondary'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Live Preview
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Editor */}
        <div className={`space-y-4 lg:col-span-6 ${mobileTab === 'preview' ? 'hidden lg:block' : ''}`}>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-subtle bg-bg-secondary p-1.5">
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeSection === sec.id
                    ? 'bg-accent-primary text-white'
                    : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <Card>
            {activeSection === 'personal' && (
              <PersonalInfoSection
                personalInfo={draft.personalInfo}
                onChange={(next) => handleDraftChange((prev) => ({ ...prev, personalInfo: next }))}
              />
            )}
            {activeSection === 'skills' && (
              <SkillsSection
                skills={draft.personalInfo.skills}
                onChange={(next) =>
                  handleDraftChange((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo, skills: next },
                  }))
                }
              />
            )}
            {activeSection === 'experience' && (
              <ExperienceSection
                experience={draft.experience}
                onChange={(next) => handleDraftChange((prev) => ({ ...prev, experience: next }))}
              />
            )}
            {activeSection === 'education' && (
              <EducationSection
                education={draft.education}
                onChange={(next) => handleDraftChange((prev) => ({ ...prev, education: next }))}
              />
            )}
            {activeSection === 'social' && (
              <SocialLinksSection
                socialLinks={draft.socialLinks}
                onChange={(next) => handleDraftChange((prev) => ({ ...prev, socialLinks: next }))}
              />
            )}
            {activeSection === 'seo' && (
              <SeoSection
                seo={draft.seo}
                onChange={(next) => handleDraftChange((prev) => ({ ...prev, seo: next }))}
              />
            )}
          </Card>
        </div>

        {/* Right Live Preview */}
        <div className={`lg:col-span-6 ${mobileTab === 'editor' ? 'hidden lg:block' : ''}`}>
          <div className="lg:sticky lg:top-20">
            <LivePreviewPane portfolio={previewPortfolio} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PortfolioEditor;
