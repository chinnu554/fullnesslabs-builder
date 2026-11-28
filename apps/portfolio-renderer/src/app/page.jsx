import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { PortfolioTemplateSwitch } from '../components/PortfolioTemplates';
import { extractSubdomainUsername, fetchPublishedPortfolio } from '../lib/tenant';

export const dynamic = 'force-dynamic';

async function resolveCurrentPortfolio(searchParams) {
  const headerList = await headers();
  const host = headerList.get('host') || '';
  let username = extractSubdomainUsername(host);

  if (!username && process.env.NODE_ENV !== 'production') {
    const resolvedParams = await searchParams;
    if (typeof resolvedParams?.username === 'string') {
      username = resolvedParams.username.trim().toLowerCase();
    }
  }

  if (!username) {
    return { portfolio: null, isBareLocalhost: process.env.NODE_ENV !== 'production' && host.startsWith('localhost') };
  }

  const portfolio = await fetchPublishedPortfolio(username, {
    userAgent: headerList.get('user-agent') || '',
    referer: headerList.get('referer') || '',
  });

  return { portfolio, isBareLocalhost: false };
}

export async function generateMetadata({ searchParams }) {
  const headerList = await headers();
  const host = headerList.get('host') || '';
  let username = extractSubdomainUsername(host);

  if (!username && process.env.NODE_ENV !== 'production') {
    const resolvedParams = await searchParams;
    if (typeof resolvedParams?.username === 'string') {
      username = resolvedParams.username.trim().toLowerCase();
    }
  }

  if (!username) {
    return {
      title: 'Portfolio Not Found — Fullness Labs',
    };
  }

  const portfolio = await fetchPublishedPortfolio(username);
  if (!portfolio) {
    return {
      title: 'Portfolio Not Found — Fullness Labs',
    };
  }

  const title =
    portfolio.seo?.title ||
    `${portfolio.personalInfo?.name || portfolio.username} — Portfolio`;
  const description =
    portfolio.seo?.description ||
    portfolio.personalInfo?.bio ||
    `Portfolio of ${portfolio.personalInfo?.name || portfolio.username} on Fullness Labs.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: portfolio.url,
      type: 'profile',
    },
  };
}

export default async function PublicPortfolioPage({ searchParams }) {
  const { portfolio, isBareLocalhost } = await resolveCurrentPortfolio(searchParams);

  if (!portfolio) {
    if (isBareLocalhost) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
          <h1 className="font-heading text-2xl font-bold">Fullness Labs Local Renderer</h1>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Visit <code className="text-violet-400">http://&lt;username&gt;.localhost:3000</code> or{' '}
            <code className="text-violet-400">http://localhost:3000/p/&lt;username&gt;</code> to
            preview a published portfolio locally.
          </p>
        </main>
      );
    }
    notFound();
  }

  return <PortfolioTemplateSwitch portfolio={portfolio} />;
}
