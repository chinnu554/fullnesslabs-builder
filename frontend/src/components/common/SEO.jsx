import { Helmet } from 'react-helmet-async';

export function SEO({
  title = 'Fullness Labs — Your Portfolio. Your Identity. Your Own Domain.',
  description = 'Build a professional portfolio in minutes. Showcase your skills, projects, and experience hosted on your own subdomain.',
  noIndex = false,
  url,
}) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
}

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h10M4 18h6" />
        </svg>
      </span>
      <span className="font-heading text-base font-bold tracking-tight text-text-primary">
        Fullness Labs
      </span>
    </span>
  );
}
