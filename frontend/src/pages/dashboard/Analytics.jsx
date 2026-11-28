import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Eye, Globe, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortfolio } from '../../hooks/usePortfolio';
import { analyticsService } from '../../services/analytics.service';
import { extractApiError, formatShortDate } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import { Card, Skeleton } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/Modal';

export function Analytics() {
  const { portfolio, isLoading: portfolioLoading } = usePortfolio();
  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState(null);
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = useCallback(async () => {
    if (!portfolio) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [overviewRes, dailyRes] = await Promise.all([
        analyticsService.getOverview(),
        analyticsService.getDaily(days),
      ]);
      setOverview(overviewRes);
      setDaily(dailyRes.records || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load analytics').message);
    } finally {
      setLoading(false);
    }
  }, [portfolio, days]);

  useEffect(() => {
    if (!portfolioLoading) {
      loadAnalytics();
    }
  }, [portfolioLoading, loadAnalytics]);

  const chartData = useMemo(() => {
    const byDate = new Map();
    for (const rec of daily) {
      const key = String(rec.date).slice(0, 10);
      byDate.set(key, (byDate.get(key) || 0) + (rec.views || 0));
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, views]) => ({
        date,
        label: formatShortDate(date),
        views,
      }));
  }, [daily]);

  if (portfolioLoading || loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No portfolio analytics available"
        description="Create and publish a portfolio to start tracking visitor views and referrers."
      />
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-status-error">{error}</p>
        <Button className="mt-4" onClick={loadAnalytics}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Analytics</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Real visitor metrics for {portfolio.username}.fullnesslabs.online (excluding bots and
            your own owner previews).
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-border-subtle bg-bg-secondary p-1">
          {[7, 30, 90].map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDays(range)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                days === range
                  ? 'bg-accent-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {range}d
            </button>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Total Portfolio Views</span>
            <Eye className="h-4 w-4 text-accent-primary" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-text-primary">
            {overview?.totalViews ?? 0}
          </p>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Last 7 Days</span>
            <TrendingUp className="h-4 w-4 text-status-success" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-text-primary">
            {overview?.viewsLast7Days ?? 0}
          </p>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Last 30 Days</span>
            <Globe className="h-4 w-4 text-accent-secondary" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-text-primary">
            {overview?.viewsLast30Days ?? 0}
          </p>
        </Card>
      </div>

      {/* Views Over Time Chart */}
      <Card>
        <h2 className="font-heading text-lg font-semibold text-text-primary">Views Over Time</h2>
        {chartData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-text-secondary">
            No views recorded in the selected {days}-day window yet.
          </div>
        ) : (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#27272A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="#A1A1AA" fontSize={12} tickLine={false} />
                <YAxis stroke="#A1A1AA" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181B',
                    borderColor: '#27272A',
                    borderRadius: '0.75rem',
                    color: '#FAFAFA',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#viewsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Referrers & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-heading text-lg font-semibold text-text-primary">
            Top Referral Sources
          </h2>
          {!overview?.topReferrers?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No referral data recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {overview.topReferrers.map((ref) => (
                <div
                  key={ref.referrer}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm"
                >
                  <span className="text-text-primary">{ref.referrer}</span>
                  <span className="font-mono text-xs text-accent-primary">{ref.views} views</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-heading text-lg font-semibold text-text-primary">Recent Activity</h2>
          {daily.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">No recent daily view records yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {daily.slice(0, 8).map((item, idx) => (
                <div
                  key={`${item.date}-${item.referrer}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="text-text-primary">{formatShortDate(item.date)}</p>
                    <p className="text-xs text-text-secondary">Source: {item.referrer}</p>
                  </div>
                  <span className="font-mono text-xs text-text-primary">{item.views} views</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default Analytics;
