import BentoBlocksRenderer from './BentoBlocksRenderer';
import {
  DeveloperProTemplate,
  MinimalLightTemplate,
  ModernDarkTemplate,
} from './PortfolioTemplates';

export const SAMPLE_PORTFOLIO = {
  username: 'eswar',
  personalInfo: {
    name: 'Eswar Rao',
    occupation: 'Full-Stack Systems Engineer',
    bio: 'Building resilient cloud platforms, developer tooling, and high-throughput web applications.',
    location: 'Hyderabad, India',
    email: 'eswar@fullnesslabs.online',
    skills: [
      { name: 'React', category: 'Frontend' },
      { name: 'Next.js', category: 'Frontend' },
      { name: 'Tailwind CSS', category: 'Frontend' },
      { name: 'Node.js', category: 'Backend' },
      { name: 'Express', category: 'Backend' },
      { name: 'MongoDB', category: 'Backend' },
    ],
  },
  socialLinks: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    website: 'https://fullnesslabs.online',
  },
  experience: [
    {
      company: 'Fullness Labs',
      jobTitle: 'Staff Platform Engineer',
      employmentType: 'Full-time',
      startDate: '2023',
      endDate: 'Present',
      description: 'Architected multi-tenant portfolio routing and edge-cached rendering.',
    },
  ],
  education: [
    {
      institution: 'National Institute of Technology',
      degree: 'B.Tech',
      fieldOfStudy: 'Computer Science',
      startYear: '2018',
      endYear: '2022',
    },
  ],
  projects: [
    {
      title: 'Edge Tenant Router',
      description: 'Subdomain routing engine serving thousands of portfolios from one API.',
      technologies: ['Node.js', 'Express', 'MongoDB'],
      githubUrl: 'https://github.com',
      liveUrl: 'https://eswar.fullnesslabs.online',
    },
    {
      title: 'Telemetry Pipeline',
      description: 'Privacy-preserving daily visitor analytics with bot filtering.',
      technologies: ['React', 'Recharts', 'MongoDB'],
      githubUrl: 'https://github.com',
    },
  ],
};

export function PortfolioRenderer({ portfolio, templateSlug }) {
  const slug = templateSlug || portfolio?.templateId?.slug || portfolio?.template?.slug || 'modern-dark';

  if (Array.isArray(portfolio?.blocks) && portfolio.blocks.length > 0) {
    return <BentoBlocksRenderer portfolio={portfolio} templateSlug={slug} />;
  }

  switch (slug) {
    case 'minimal-light':
      return <MinimalLightTemplate portfolio={portfolio} />;
    case 'developer-pro':
      return <DeveloperProTemplate portfolio={portfolio} />;
    case 'modern-dark':
    default:
      return <ModernDarkTemplate portfolio={portfolio} />;
  }
}

export default PortfolioRenderer;
