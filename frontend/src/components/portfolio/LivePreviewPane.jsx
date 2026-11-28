import { useState } from 'react';
import { ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ENV } from '../../constants/config';
import PortfolioRenderer from './PortfolioRenderer';

export function LivePreviewPane({ portfolio }) {
  const [viewport, setViewport] = useState('desktop');

  const widthClass =
    viewport === 'mobile'
      ? 'w-[375px]'
      : viewport === 'tablet'
        ? 'w-[768px]'
        : 'w-full';

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-secondary px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <span className="h-2 w-2 rounded-full bg-status-success" />
          <span className="font-mono">
            {portfolio?.username || 'preview'}.{ENV.MAIN_DOMAIN}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border-subtle bg-bg-primary p-0.5">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewport(mode.id)}
                  aria-label={`Preview ${mode.label}`}
                  className={`rounded-md p-1.5 transition-colors ${
                    viewport === mode.id
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          <Link
            to="/dashboard/preview"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs font-medium text-text-primary hover:border-accent-primary/50"
          >
            Full Preview
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-zinc-950 p-3">
        <div
          className={`mx-auto min-h-[520px] max-w-full overflow-hidden rounded-xl border border-border-subtle transition-all ${widthClass}`}
        >
          <PortfolioRenderer portfolio={portfolio} />
        </div>
      </div>
    </div>
  );
}

export default LivePreviewPane;
