import { SEO } from '../../components/common/SEO';

export function PrivacyPolicy() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <SEO title="Privacy Policy — Fullness Labs" />
      <h1 className="font-heading text-3xl font-bold text-text-primary">Privacy Policy</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-text-secondary">
        <p>
          Fullness Labs collects only the account information and portfolio content you explicitly
          provide to build and publish your portfolio on fullnesslabs.online.
        </p>
        <p>
          Authentication uses secure HTTP-only cookies. Public portfolio analytics store daily
          aggregated view counts and domain referrers without storing visitor IP addresses or
          personal tracking cookies.
        </p>
        <p>
          Questions regarding your data can be sent to{' '}
          <a href="mailto:support@fullnesslabs.online" className="text-accent-primary underline">
            support@fullnesslabs.online
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export function TermsOfService() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <SEO title="Terms of Service — Fullness Labs" />
      <h1 className="font-heading text-3xl font-bold text-text-primary">Terms of Service</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-text-secondary">
        <p>
          By using Fullness Labs, you agree to publish only accurate, lawful content that you own
          or have permission to share on your fullnesslabs.online subdomain.
        </p>
        <p>
          Reserved platform subdomains and abusive, malicious, or infringing portfolios may be
          unpublished or removed to protect platform integrity.
        </p>
      </div>
    </div>
  );
}
