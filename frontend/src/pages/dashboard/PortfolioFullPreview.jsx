import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePortfolio } from '../../hooks/usePortfolio';
import PortfolioRenderer from '../../components/portfolio/PortfolioRenderer';
import Button from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Card';

export function PortfolioFullPreview() {
  const { portfolio, projects, isLoading } = usePortfolio();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-primary p-8">
        <Skeleton className="mx-auto h-96 max-w-4xl" />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary p-6 text-center">
        <p className="text-text-secondary">No portfolio found to preview.</p>
        <Link to="/dashboard" className="mt-4">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border-subtle bg-bg-secondary/95 px-4 py-2.5 backdrop-blur">
        <span className="text-xs font-medium text-text-secondary">
          Preview Mode — {portfolio.username}.fullnesslabs.online ({portfolio.status})
        </span>
        <Link to="/dashboard/portfolio">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Editor
          </Button>
        </Link>
      </div>
      <PortfolioRenderer portfolio={{ ...portfolio, projects }} />
    </div>
  );
}

export default PortfolioFullPreview;
