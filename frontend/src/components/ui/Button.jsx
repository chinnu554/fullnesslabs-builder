import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-accent-primary text-white hover:bg-accent-primary/90 border border-accent-primary/50 shadow-sm',
  secondary:
    'bg-bg-card text-text-primary hover:bg-zinc-800 border border-border-subtle',
  outline:
    'bg-transparent text-text-primary hover:bg-bg-card border border-border-subtle',
  ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-card/70',
  danger:
    'bg-status-error/15 text-status-error hover:bg-status-error/25 border border-status-error/30',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-6 text-sm rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary/50 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export default Button;
