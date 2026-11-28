export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-xl border border-border-subtle bg-bg-card p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

const BADGE_VARIANTS = {
  default: 'bg-zinc-800 text-text-secondary border-border-subtle',
  accent: 'bg-accent-primary/15 text-accent-primary border-accent-primary/30',
  success: 'bg-status-success/15 text-status-success border-status-success/30',
  error: 'bg-status-error/15 text-status-error border-status-error/30',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-zinc-800/80 ${className}`} />;
}
