import BentoBlocksRenderer from './BentoBlocksRenderer';
import {
  Briefcase,
  ExternalLink,
  Github,
  GraduationCap,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Twitter,
} from 'lucide-react';

function groupSkills(skills = []) {
  return skills.reduce((acc, skill) => {
    const cat = skill.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill.name);
    return acc;
  }, {});
}

function SocialLinksRow({ socialLinks = {}, dark = true }) {
  const links = [
    { key: 'github', label: 'GitHub', href: socialLinks.github, icon: Github },
    { key: 'linkedin', label: 'LinkedIn', href: socialLinks.linkedin, icon: Linkedin },
    { key: 'twitter', label: 'Twitter / X', href: socialLinks.twitter, icon: Twitter },
    { key: 'instagram', label: 'Instagram', href: socialLinks.instagram, icon: Instagram },
    { key: 'website', label: 'Website', href: socialLinks.website, icon: Globe },
  ].filter((item) => Boolean(item.href));

  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              dark
                ? 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-violet-500/60 hover:text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
          </a>
        );
      })}
    </div>
  );
}

export function ModernDarkTemplate({ portfolio }) {
  const info = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || [];
  const education = portfolio?.education || [];
  const experience = portfolio?.experience || [];
  const groupedSkills = groupSkills(info.skills || []);

  return (
    <main className="min-h-screen bg-[#09090B] text-zinc-100">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="flex flex-col gap-6 border-b border-zinc-800/80 pb-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
              {portfolio?.username}.fullnesslabs.online
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {info.name}
            </h1>
            {info.occupation && (
              <p className="text-base font-medium text-violet-400 sm:text-lg">{info.occupation}</p>
            )}
            {info.bio && (
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                {info.bio}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-zinc-400">
              {info.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  {info.location}
                </span>
              )}
              {info.email && (
                <a
                  href={`mailto:${info.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-zinc-500" />
                  {info.email}
                </a>
              )}
            </div>
            <div className="pt-2">
              <SocialLinksRow socialLinks={portfolio?.socialLinks} dark />
            </div>
          </div>

          {info.profileImage && (
            <img
              src={info.profileImage}
              alt={info.name || 'Profile'}
              loading="lazy"
              className="h-24 w-24 shrink-0 rounded-2xl border border-zinc-800 object-cover sm:h-28 sm:w-28"
            />
          )}
        </header>

        {Object.keys(groupedSkills).length > 0 && (
          <section className="border-b border-zinc-800/80 py-8">
            <h2 className="font-heading text-lg font-semibold text-white">Skills & Stack</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div key={category} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {category}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {items.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="border-b border-zinc-800/80 py-8">
            <h2 className="font-heading text-lg font-semibold text-white">Selected Projects</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {projects.map((project, idx) => (
                <article
                  key={project._id || `${project.title}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"
                >
                  <div>
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        className="mb-3 h-40 w-full rounded-lg border border-zinc-800 object-cover"
                      />
                    )}
                    <h3 className="font-heading text-base font-semibold text-white">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                        {project.description}
                      </p>
                    )}
                    {project.technologies?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.technologies.map((tech, tIdx) => (
                          <span
                            key={`${tech}-${tIdx}`}
                            className="rounded bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {(project.githubUrl || project.liveUrl) && (
                    <div className="mt-4 flex items-center gap-4 border-t border-zinc-800 pt-3 text-xs font-medium">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-zinc-300 hover:text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Code
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="border-b border-zinc-800/80 py-8">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-white">
              <Briefcase className="h-4 w-4 text-violet-400" />
              Experience
            </h2>
            <div className="mt-4 space-y-4">
              {experience.map((exp, idx) => (
                <div key={`${exp.company}-${idx}`} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-white">{exp.jobTitle}</h3>
                      <p className="text-sm text-violet-300">
                        {exp.company} {exp.employmentType ? `· ${exp.employmentType}` : ''}
                      </p>
                    </div>
                    {(exp.startDate || exp.endDate) && (
                      <span className="text-xs text-zinc-400">
                        {exp.startDate} — {exp.endDate || 'Present'}
                      </span>
                    )}
                  </div>
                  {exp.description && (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="py-8">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-white">
              <GraduationCap className="h-4 w-4 text-violet-400" />
              Education
            </h2>
            <div className="mt-4 space-y-4">
              {education.map((edu, idx) => (
                <div key={`${edu.institution}-${idx}`} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-white">{edu.institution}</h3>
                      <p className="text-sm text-zinc-300">
                        {edu.degree}
                        {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                      </p>
                    </div>
                    {(edu.startYear || edu.endYear) && (
                      <span className="text-xs text-zinc-400">
                        {edu.startYear} — {edu.endYear || 'Present'}
                      </span>
                    )}
                  </div>
                  {edu.description && (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export function MinimalLightTemplate({ portfolio }) {
  const info = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || [];
  const education = portfolio?.education || [];
  const experience = portfolio?.experience || [];
  const groupedSkills = groupSkills(info.skills || []);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-zinc-900">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="border-b border-zinc-200 pb-10">
          <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                {info.name}
              </h1>
              {info.occupation && (
                <p className="text-base font-medium text-zinc-600">{info.occupation}</p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                {info.location && <span>{info.location}</span>}
                {info.email && (
                  <a href={`mailto:${info.email}`} className="underline hover:text-zinc-900">
                    {info.email}
                  </a>
                )}
              </div>
            </div>
            {info.profileImage && (
              <img
                src={info.profileImage}
                alt={info.name || 'Profile'}
                loading="lazy"
                className="h-20 w-20 rounded-full border border-zinc-200 object-cover"
              />
            )}
          </div>
          {info.bio && (
            <p className="mt-5 text-sm leading-relaxed text-zinc-700 sm:text-base">{info.bio}</p>
          )}
          <div className="mt-5">
            <SocialLinksRow socialLinks={portfolio?.socialLinks} dark={false} />
          </div>
        </header>

        {projects.length > 0 && (
          <section className="border-b border-zinc-200 py-9">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Projects
            </h2>
            <div className="mt-5 space-y-6">
              {projects.map((project, idx) => (
                <article
                  key={project._id || `${project.title}-${idx}`}
                  className="rounded-xl border border-zinc-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-zinc-950">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs font-medium">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-zinc-600 underline hover:text-zinc-950"
                        >
                          GitHub
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 underline hover:text-indigo-800"
                        >
                          Live
                        </a>
                      )}
                    </div>
                  </div>
                  {project.description && (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {project.description}
                    </p>
                  )}
                  {project.technologies?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech, tIdx) => (
                        <span
                          key={`${tech}-${tIdx}`}
                          className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {Object.keys(groupedSkills).length > 0 && (
          <section className="border-b border-zinc-200 py-9">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Skills
            </h2>
            <div className="mt-4 space-y-3">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div key={category} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                  <span className="w-32 shrink-0 text-sm font-medium text-zinc-900">
                    {category}
                  </span>
                  <span className="text-sm text-zinc-600">{items.join(' · ')}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section className="border-b border-zinc-200 py-9">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Experience
            </h2>
            <div className="mt-5 space-y-5">
              {experience.map((exp, idx) => (
                <div key={`${exp.company}-${idx}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-medium text-zinc-950">
                      {exp.jobTitle} — {exp.company}
                    </h3>
                    <span className="text-xs text-zinc-500">
                      {exp.startDate} — {exp.endDate || 'Present'}
                    </span>
                  </div>
                  {exp.description && (
                    <p className="mt-1.5 text-sm text-zinc-600">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="py-9">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Education
            </h2>
            <div className="mt-5 space-y-4">
              {education.map((edu, idx) => (
                <div key={`${edu.institution}-${idx}`} className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h3 className="font-medium text-zinc-950">{edu.institution}</h3>
                    <p className="text-sm text-zinc-600">
                      {edu.degree}
                      {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {edu.startYear} — {edu.endYear || 'Present'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export function DeveloperProTemplate({ portfolio }) {
  const info = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || [];
  const education = portfolio?.education || [];
  const experience = portfolio?.experience || [];
  const groupedSkills = groupSkills(info.skills || []);

  return (
    <main className="min-h-screen bg-[#0B0F19] text-slate-100">
      <div className="border-b border-slate-800 bg-slate-950/70 px-5 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between text-xs font-mono text-slate-400">
          <span>~/{portfolio?.username}</span>
          <span className="text-emerald-400">● fullnesslabs.online</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <header className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-3">
            <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">{info.name}</h1>
            {info.occupation && (
              <p className="font-mono text-sm text-indigo-400">{`> ${info.occupation}`}</p>
            )}
            {info.bio && (
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300">{info.bio}</p>
            )}
            <div className="pt-1">
              <SocialLinksRow socialLinks={portfolio?.socialLinks} dark />
            </div>
          </div>
          {info.profileImage && (
            <img
              src={info.profileImage}
              alt={info.name || 'Profile'}
              loading="lazy"
              className="h-24 w-24 rounded-xl border border-slate-700 object-cover"
            />
          )}
        </header>

        {projects.length > 0 && (
          <section className="mt-10">
            <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-indigo-400">
              // Featured Builds
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, idx) => (
                <article
                  key={project._id || `${project.title}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  <div>
                    <h3 className="font-heading text-base font-semibold text-white">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {project.description}
                      </p>
                    )}
                    {project.technologies?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.technologies.map((tech, tIdx) => (
                          <span
                            key={`${tech}-${tIdx}`}
                            className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {(project.githubUrl || project.liveUrl) && (
                    <div className="mt-4 flex gap-4 border-t border-slate-800 pt-3 text-xs font-mono">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-300 hover:text-white"
                        >
                          [src]
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 hover:text-indigo-300"
                        >
                          [demo]
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {Object.keys(groupedSkills).length > 0 && (
            <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-indigo-400">
                // Tech Stack
              </h2>
              <div className="mt-4 space-y-3">
                {Object.entries(groupedSkills).map(([category, items]) => (
                  <div key={category}>
                    <p className="font-mono text-xs text-slate-400">{category}</p>
                    <p className="mt-1 text-sm text-slate-200">{items.join(', ')}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(experience.length > 0 || education.length > 0) && (
            <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-indigo-400">
                // Timeline
              </h2>
              <div className="mt-4 space-y-4">
                {experience.map((exp, idx) => (
                  <div key={`exp-${idx}`} className="border-l-2 border-indigo-500/60 pl-3">
                    <p className="text-sm font-medium text-white">
                      {exp.jobTitle} · {exp.company}
                    </p>
                    <p className="font-mono text-xs text-slate-400">
                      {exp.startDate} — {exp.endDate || 'Present'}
                    </p>
                  </div>
                ))}
                {education.map((edu, idx) => (
                  <div key={`edu-${idx}`} className="border-l-2 border-slate-700 pl-3">
                    <p className="text-sm font-medium text-white">{edu.institution}</p>
                    <p className="text-xs text-slate-400">
                      {edu.degree}{' '}
                      {edu.startYear ? `(${edu.startYear}–${edu.endYear || 'Present'})` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export function PortfolioTemplateSwitch({ portfolio }) {
  const slug = portfolio?.template?.slug || 'modern-dark';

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
