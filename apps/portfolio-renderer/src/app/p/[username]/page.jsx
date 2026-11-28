import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { PortfolioTemplateSwitch } from '../../../components/PortfolioTemplates';
import { fetchPublishedPortfolio } from '../../../lib/tenant';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  if (process.env.NODE_ENV === 'production') {
    return { title: 'Not Found — Fullness Labs' };
  }
  const { username } = await params;
  const portfolio = await fetchPublishedPortfolio(username);

  if (!portfolio) {
    return { title: 'Portfolio Not Found — Fullness Labs' };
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

export default async function LocalUsernamePortfolioPage({ params }) {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  const { username } = await params;
  const headerList = await headers();
  const portfolio = await fetchPublishedPortfolio(username, {
    userAgent: headerList.get('user-agent') || '',
    referer: headerList.get('referer') || '',
  });

  if (!portfolio) {
    notFound();
  }

  return <PortfolioTemplateSwitch portfolio={portfolio} />;
}
