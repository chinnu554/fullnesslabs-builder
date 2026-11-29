import PortfolioCarousel from './PortfolioCarousel';
import {
  Briefcase,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Twitter,
} from 'lucide-react';

const THEME_TOKENS = {
  'minimal-light': {
    page: 'bg-[#FAFAFA] text-zinc-900',
    card: 'border-zinc-200 bg-white',
    accentCard: 'border-indigo-200 bg-indigo-50/70',
    defaultCard: 'border-zinc-200/80 bg-zinc-50/80',
    heading: 'text-zinc-950',
    muted: 'text-zinc-600',
    badge: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    accentText: 'text-indigo-600',
    btn: 'bg-zinc-950 text-white hover:bg-zinc-800',
    divider: 'border-zinc-200',
  },
  'developer-pro': {
    page: 'bg-[#0B0F19] text-slate-100',
    card: 'border-slate-800 bg-slate-900/70',
    accentCard: 'border-indigo-500/40 bg-indigo-950/40',
    defaultCard: 'border-slate-800/80 bg-slate-900/40',
    heading: 'text-white',
    muted: 'text-slate-400',
    badge: 'bg-slate-950 text-slate-300 border-slate-700',
    accentText: 'text-indigo-400',
    btn: 'bg-indigo-600 text-white hover:bg-indigo-500',
    divider: 'border-slate-800',
  },
  'modern-dark': {
    page: 'bg-[#09090B] text-zinc-100',
    card: 'border-zinc-800 bg-zinc-900/70',
    accentCard: 'border-violet-500/40 bg-violet-500/10',
    defaultCard: 'border-zinc-800/80 bg-zinc-900/40',
    heading: 'text-white',
    muted: 'text-zinc-400',
    badge: 'bg-zinc-950 text-zinc-200 border-zinc-800',
    accentText: 'text-violet-400',
    btn: 'bg-violet-600 text-white hover:bg-violet-500',
    divider: 'border-zinc-800',
  },
};

const PADDING_CLASS = { sm: 'p-0', md: 'p-0', lg: 'p-0' };
const ALIGN_CLASS = { left: 'text-left', center: 'text-center', right: 'text-right' };

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

function isSafeNavUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('#') || url.startsWith('/') || isSafeHttpUrl(url);
}

const FONT_STACK_MAP = {
  sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
  heading: "'Space Grotesk', Inter, ui-sans-serif, sans-serif",
  serif: "Georgia, Cambria, 'Times New Roman', Times, serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
};

const FONT_WEIGHT_MAP = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};

function getBlockTextStyle(style = {}) {
  const result = {};
  if (style.textColor) result.color = style.textColor;
  if (style.fontFamily && FONT_STACK_MAP[style.fontFamily]) {
    result.fontFamily = FONT_STACK_MAP[style.fontFamily];
  }
  if (style.fontWeight && FONT_WEIGHT_MAP[style.fontWeight]) {
    result.fontWeight = FONT_WEIGHT_MAP[style.fontWeight];
  }
  if (style.italic) {
    result.fontStyle = 'italic';
  }
  if (typeof style.fontSize === 'number' && style.fontSize >= 10 && style.fontSize <= 96) {
    result.fontSize = `${style.fontSize}px`;
    result.lineHeight = '1.45';
  }
  return result;
}

function resolveSlotStyling(style = {}, slotKey, theme = {}, options = {}) {
  const {
    fontClass = '',
    sizeClass = '',
    emScale = '',
    weightClass = '',
    colorClass = '',
    extraClass = '',
    forceColor = false,
  } = options;

  const slotOverride = (style.slots && slotKey && style.slots[slotKey]) || {};
  const hasSlotColor = Boolean(slotOverride.textColor);
  const hasBlockColor = Boolean(style.textColor);
  const hasSlotFont = Boolean(slotOverride.fontFamily);
  const hasBlockFont = Boolean(style.fontFamily);
  const hasSlotWeight = Boolean(slotOverride.fontWeight);
  const hasBlockWeight = Boolean(style.fontWeight);
  const hasSlotSize = typeof slotOverride.fontSize === 'number' && slotOverride.fontSize >= 10;
  const hasBlockSize = typeof style.fontSize === 'number' && style.fontSize >= 10;

  const inlineStyle = {};
  if (hasSlotColor) {
    inlineStyle.color = slotOverride.textColor;
  } else if (forceColor && hasBlockColor) {
    inlineStyle.color = style.textColor;
  }
  if (hasSlotFont && FONT_STACK_MAP[slotOverride.fontFamily]) {
    inlineStyle.fontFamily = FONT_STACK_MAP[slotOverride.fontFamily];
  }
  if (hasSlotWeight && FONT_WEIGHT_MAP[slotOverride.fontWeight]) {
    inlineStyle.fontWeight = FONT_WEIGHT_MAP[slotOverride.fontWeight];
  }
  if (slotOverride.italic !== undefined) {
    inlineStyle.fontStyle = slotOverride.italic ? 'italic' : 'normal';
  }
  if (hasSlotSize) {
    inlineStyle.fontSize = `${slotOverride.fontSize}px`;
    inlineStyle.lineHeight = '1.35';
  }

  const effectiveColorClass = hasSlotColor
    ? ''
    : hasBlockColor
      ? colorClass === theme.muted
        ? 'opacity-80'
        : colorClass === theme.accentText
          ? 'opacity-90'
          : ''
      : colorClass;

  const effectiveFontClass = hasSlotFont || hasBlockFont ? '' : fontClass;
  const effectiveWeightClass = hasSlotWeight || hasBlockWeight ? '' : weightClass;
  const effectiveSizeClass = hasSlotSize ? '' : hasBlockSize ? emScale : sizeClass;

  return {
    style: Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined,
    className: [
      effectiveFontClass,
      effectiveSizeClass,
      effectiveWeightClass,
      effectiveColorClass,
      extraClass,
    ]
      .filter(Boolean)
      .join(' '),
  };
}

function getEffectiveTypography(style = {}, theme = {}) {
  const hasFont = Boolean(style.fontFamily);
  const hasWeight = Boolean(style.fontWeight);
  const hasSize = typeof style.fontSize === 'number' && style.fontSize >= 10;
  const hasColor = Boolean(style.textColor);

  return {
    hasFont,
    hasWeight,
    hasSize,
    hasColor,
    headingFont: hasFont ? '' : 'font-heading',
    headingColor: hasColor ? '' : theme.heading,
    mutedColor: hasColor ? 'opacity-80' : theme.muted,
    accentColor: hasColor ? 'opacity-90' : theme.accentText,
    weightClass: (fallback) => (hasWeight ? '' : fallback),
    sizeClass: (fallback, emScale = 'text-[1em]') => (hasSize ? emScale : fallback),
  };
}

function sanitizeSectionId(id) {
  if (typeof id !== 'string') return undefined;
  const cleaned = id.trim().replace(/^#+/, '');
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(cleaned) ? cleaned : undefined;
}

function groupSkills(skills = []) {
  return skills.reduce((acc, skill) => {
    const cat = skill.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill.name);
    return acc;
  }, {});
}

function SocialLinks({ socialLinks = {}, theme, align = 'left' }) {
  const items = [
    { key: 'github', label: 'GitHub', href: socialLinks.github, icon: Github },
    { key: 'linkedin', label: 'LinkedIn', href: socialLinks.linkedin, icon: Linkedin },
    { key: 'twitter', label: 'Twitter / X', href: socialLinks.twitter, icon: Twitter },
    { key: 'instagram', label: 'Instagram', href: socialLinks.instagram, icon: Instagram },
    { key: 'website', label: 'Website', href: socialLinks.website, icon: Globe },
  ].filter((item) => isSafeHttpUrl(item.href));

  if (items.length === 0) return null;

  const justify =
    align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

  return (
    <div className={`flex flex-wrap gap-2.5 ${justify}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${theme.badge}`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
          </a>
        );
      })}
    </div>
  );
}

export function BentoBlocksRenderer({ portfolio, templateSlug = 'modern-dark' }) {
  const theme = THEME_TOKENS[templateSlug] || THEME_TOKENS['modern-dark'];
  const allBlocks = portfolio?.blocks || [];
  const sectionIds = new Set(allBlocks.filter((b) => b.type === 'section').map((b) => b.id));
  const blocks = allBlocks.filter((b) => !b.hidden);
  const childrenBySection = new Map();
  const topLevelBlocks = [];

  for (const block of blocks) {
    if (block.parentId && block.type !== 'section' && sectionIds.has(block.parentId)) {
      const list = childrenBySection.get(block.parentId) || [];
      list.push(block);
      childrenBySection.set(block.parentId, list);
    } else {
      topLevelBlocks.push(block);
    }
  }

  const sortByXY = (a, b) =>
    (a.frame?.y ?? 0) - (b.frame?.y ?? 0) || (a.frame?.x ?? 0) - (b.frame?.x ?? 0);

  const info = portfolio?.personalInfo || {};
  const projects = portfolio?.projects || [];
  const education = portfolio?.education || [];
  const experience = portfolio?.experience || [];
  const groupedSkills = groupSkills(info.skills || []);
  const canvasHeight = portfolio?.canvasHeight || 1200;
  const pageBg = portfolio?.canvasBackgroundColor || undefined;

  const getSurfaceMeta = (block) => {
    const props = block.props || {};
    const style = block.style || {};
    const alignClass = ALIGN_CLASS[style.align] || ALIGN_CLASS.left;
    const isFramelessImage =
      block.type === 'image' &&
      !style.backgroundColor &&
      (style.variant === 'minimal' || style.variant === 'card' || !style.variant);
    const isMinimalLinks =
      block.type === 'links' && (style.variant || 'minimal') === 'minimal' && !style.backgroundColor;
    const padClass =
      block.type === 'button' || block.type === 'divider'
        ? 'p-0'
        : PADDING_CLASS[style.padding] || 'p-0';
    const radiusClass =
      style.radius === 'none'
        ? 'rounded-none'
        : style.radius === 'md'
          ? 'rounded-lg'
          : style.radius === '2xl'
            ? 'rounded-3xl'
            : 'rounded-2xl';

    const variantClass =
      block.type === 'button' || style.variant === 'minimal' || isFramelessImage
        ? `${style.backgroundColor && block.type !== 'button' ? radiusClass : ''} border-transparent bg-transparent`.trim()
        : style.variant === 'accent'
          ? `${radiusClass} border ${theme.accentCard}`
          : style.variant === 'default'
            ? `${radiusClass} border ${theme.defaultCard}`
            : `${radiusClass} border ${theme.card}`;

    const wrapperClass = `flex-1 overflow-hidden ${variantClass} ${padClass} ${alignClass}`.trim();
    const typo = getEffectiveTypography(style, theme);
    const boxStyle = {};
    if (style.backgroundColor && block.type !== 'button') {
      boxStyle.backgroundColor = style.backgroundColor;
    }
    if (!isMinimalLinks && block.type !== 'button') {
      if (typeof style.paddingX === 'number' && style.paddingX >= 0) {
        boxStyle.paddingLeft = `${style.paddingX}px`;
        boxStyle.paddingRight = `${style.paddingX}px`;
      }
      if (typeof style.paddingY === 'number' && style.paddingY >= 0) {
        boxStyle.paddingTop = `${style.paddingY}px`;
        boxStyle.paddingBottom = `${style.paddingY}px`;
      }
    }
    const inlineColors = {
      ...boxStyle,
      ...getBlockTextStyle(style),
    };

    return { props, style, wrapperClass, boxStyle, inlineColors, typo };
  };

  const renderBlockInner = (block) => {
    const { props, style, wrapperClass, inlineColors, typo } = getSurfaceMeta(block);
    const slot = (key, opts = {}) => resolveSlotStyling(style, key, theme, opts);

    switch (block.type) {
              case 'hero':
                return (
                  <header key={block.id} className={wrapperClass} style={inlineColors}>
                    <div
                      className={`flex flex-col gap-5 sm:flex-row sm:items-center ${
                        style.align === 'center'
                          ? 'sm:flex-col sm:text-center'
                          : 'sm:justify-between'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <h1
                          {...slot('name', {
                            fontClass: 'font-heading',
                            sizeClass: 'text-3xl sm:text-4xl',
                            emScale: 'text-[1.4em]',
                            weightClass: 'font-bold',
                            colorClass: theme.heading,
                            extraClass: 'tracking-tight',
                          })}
                        >
                          {info.name}
                        </h1>
                        {info.occupation && (
                          <p
                            {...slot('occupation', {
                              sizeClass: 'text-base',
                              emScale: 'text-[0.85em]',
                              weightClass: 'font-medium',
                              colorClass: theme.accentText,
                            })}
                          >
                            {info.occupation}
                          </p>
                        )}
                        {info.bio && (
                          <p
                            {...slot('bio', {
                              sizeClass: 'text-sm',
                              emScale: 'text-[0.75em]',
                              colorClass: theme.muted,
                              extraClass: 'max-w-2xl leading-relaxed',
                            })}
                          >
                            {info.bio}
                          </p>
                        )}
                        <div
                          className={`flex flex-wrap gap-4 pt-1 ${typo.sizeClass('text-xs', 'text-[0.7em]')} ${typo.mutedColor} ${
                            style.align === 'center' ? 'justify-center' : ''
                          }`}
                        >
                          {props.showLocation !== false && info.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5" />
                              {info.location}
                            </span>
                          )}
                          {props.showEmail !== false && info.email && (
                            <a
                              href={`mailto:${info.email}`}
                              className="inline-flex items-center gap-1.5 hover:underline"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              {info.email}
                            </a>
                          )}
                        </div>
                        {props.showSocials !== false && (
                          <div className="pt-2">
                            <SocialLinks
                              socialLinks={portfolio?.socialLinks}
                              theme={theme}
                              align={style.align}
                            />
                          </div>
                        )}
                      </div>
                      {props.showAvatar !== false && isSafeHttpUrl(info.profileImage) && (
                        <img
                          src={info.profileImage}
                          alt={info.name || 'Profile'}
                          loading="lazy"
                          className="h-24 w-24 shrink-0 rounded-2xl border border-current/15 object-cover"
                        />
                      )}
                    </div>
                  </header>
                );

              case 'heading': {
                const Tag = props.level === 'h3' ? 'h3' : 'h2';
                return (
                  <div key={block.id} className={wrapperClass} style={inlineColors}>
                    <Tag
                      {...slot('title', {
                        fontClass: 'font-heading',
                        sizeClass: Tag === 'h2' ? 'text-2xl' : 'text-xl',
                        emScale: 'text-[1em]',
                        weightClass: 'font-bold',
                        colorClass: theme.heading,
                      })}
                    >
                      {props.text}
                    </Tag>
                    {props.subtitle && (
                      <p
                        {...slot('subtitle', {
                          sizeClass: 'text-sm',
                          emScale: 'text-[0.7em]',
                          colorClass: theme.muted,
                          extraClass: 'mt-1.5',
                        })}
                      >
                        {props.subtitle}
                      </p>
                    )}
                  </div>
                );
              }

              case 'text':
                return (
                  <div key={block.id} className={wrapperClass} style={inlineColors}>
                    {props.title && (
                      <h3
                        {...slot('title', {
                          fontClass: 'font-heading',
                          sizeClass: 'text-base',
                          emScale: 'text-[1.15em]',
                          weightClass: 'font-semibold',
                          colorClass: theme.heading,
                        })}
                      >
                        {props.title}
                      </h3>
                    )}
                    {props.body && (
                      <p
                        {...slot('body', {
                          sizeClass: 'text-sm',
                          emScale: 'text-[1em]',
                          colorClass: theme.muted,
                          extraClass: 'mt-2 whitespace-pre-line leading-relaxed',
                        })}
                      >
                        {props.body}
                      </p>
                    )}
                  </div>
                );

              case 'image': {
                const radius =
                  props.rounded === 'full'
                    ? 'rounded-full'
                    : props.rounded === 'md'
                      ? 'rounded-lg'
                      : 'rounded-2xl';
                return isSafeHttpUrl(props.url) ? (
                  <figure
                    key={block.id}
                    className={`flex h-full w-full flex-col ${wrapperClass}`}
                    style={inlineColors}
                  >
                    <img
                      src={props.url}
                      alt={props.alt || 'Portfolio image'}
                      loading="lazy"
                      className={`min-h-0 w-full flex-1 object-cover ${radius}`}
                    />
                    {props.caption && (
                      <figcaption
                        {...slot('caption', {
                          sizeClass: 'text-xs',
                          emScale: 'text-[0.85em]',
                          colorClass: theme.muted,
                          extraClass: 'mt-2',
                        })}
                      >
                        {props.caption}
                      </figcaption>
                    )}
                  </figure>
                ) : null;
              }

              case 'button': {
                const isHttp = isSafeHttpUrl(props.url);
                if (!isSafeNavUrl(props.url)) return null;
                const newTab = props.openInNewTab !== false;
                const btnVariant = props.buttonVariant || 'solid';
                const btnPadClass =
                  props.buttonSize === 'lg'
                    ? 'px-5 py-2.5'
                    : props.buttonSize === 'sm'
                      ? 'px-3 py-1'
                      : 'px-4 py-1.5';
                const btnSizeText =
                  props.buttonSize === 'lg'
                    ? 'text-base'
                    : props.buttonSize === 'sm'
                      ? 'text-xs'
                      : 'text-sm';
                const btnShapeClass =
                  props.rounded === 'full'
                    ? 'rounded-full'
                    : props.rounded === 'md'
                      ? 'rounded-lg'
                      : 'rounded-xl';
                const justifyClass =
                  style.align === 'left'
                    ? 'justify-start'
                    : style.align === 'right'
                      ? 'justify-end'
                      : 'justify-center';
                const variantClass =
                  btnVariant === 'outline'
                    ? `border ${theme.divider} bg-transparent hover:bg-white/5 ${theme.heading}`
                    : btnVariant === 'ghost'
                      ? `bg-transparent hover:bg-white/10 ${theme.accentText}`
                      : theme.btn;

                const btnSlot = slot('label', {
                  sizeClass: btnSizeText,
                  emScale: 'text-[1em]',
                  weightClass: 'font-medium',
                  forceColor: true,
                  extraClass: `flex h-full w-full flex-1 items-center ${justifyClass} gap-2 transition-colors ${btnShapeClass} ${btnPadClass} ${variantClass}`.trim(),
                });

                const colorOverrides = {};
                if (typeof style.paddingX === 'number' && style.paddingX >= 0) {
                  colorOverrides.paddingLeft = `${style.paddingX}px`;
                  colorOverrides.paddingRight = `${style.paddingX}px`;
                }
                if (typeof style.paddingY === 'number' && style.paddingY >= 0) {
                  colorOverrides.paddingTop = `${style.paddingY}px`;
                  colorOverrides.paddingBottom = `${style.paddingY}px`;
                }
                const effectiveBtnColor = props.buttonColor || style.backgroundColor;
                if (effectiveBtnColor) {
                  if (btnVariant === 'outline') {
                    colorOverrides.borderColor = effectiveBtnColor;
                    if (!btnSlot.style?.color) colorOverrides.color = effectiveBtnColor;
                  } else if (btnVariant === 'ghost') {
                    if (!btnSlot.style?.color) colorOverrides.color = effectiveBtnColor;
                  } else {
                    colorOverrides.backgroundColor = effectiveBtnColor;
                    colorOverrides.borderColor = effectiveBtnColor;
                  }
                }
                const mergedBtnStyle =
                  btnSlot.style || Object.keys(colorOverrides).length > 0
                    ? { ...colorOverrides, ...(btnSlot.style || {}) }
                    : undefined;

                return (
                  <div
                    key={block.id}
                    className={`flex h-full w-full flex-1 ${wrapperClass}`}
                    style={inlineColors}
                  >
                    <a
                      href={props.url}
                      target={isHttp && newTab ? '_blank' : undefined}
                      rel={isHttp && newTab ? 'noopener noreferrer' : undefined}
                      {...btnSlot}
                      style={mergedBtnStyle}
                    >
                      <span>{props.label || 'Learn More'}</span>
                      {isHttp && <ExternalLink className="h-4 w-4 shrink-0" />}
                    </a>
                  </div>
                );
              }

              case 'links': {
                const items = Array.isArray(props.links) ? props.links : [];
                const layout = props.layout || 'list';
                const newTab = props.openInNewTab !== false;
                const isMinimalOuter =
                  (style.variant || 'card') === 'minimal' && !style.backgroundColor;
                const justifyClass =
                  style.align === 'center'
                    ? 'justify-center'
                    : style.align === 'right'
                      ? 'justify-end'
                      : 'justify-start';
                const containerClass =
                  layout === 'pills'
                    ? `flex flex-wrap gap-2 ${justifyClass}`
                    : layout === 'grid'
                      ? 'grid gap-2 sm:grid-cols-2'
                      : 'flex flex-col gap-2';

                return (
                  <div key={block.id} className={wrapperClass} style={inlineColors}>
                    {props.title && (
                      <h2
                        {...slot('title', {
                          fontClass: 'font-heading',
                          sizeClass: 'text-base',
                          emScale: 'text-[1.1em]',
                          weightClass: 'font-semibold',
                          colorClass: theme.heading,
                          extraClass: 'mb-3',
                        })}
                      >
                        {props.title}
                      </h2>
                    )}
                    <div className={containerClass}>
                      {items.map((item, idx) => {
                        const isHttp = isSafeHttpUrl(item.url);
                        if (!isSafeNavUrl(item.url)) return null;
                        const linkProps = slot('links', {
                          sizeClass: 'text-xs',
                          emScale: 'text-[0.95em]',
                          weightClass: 'font-medium',
                          colorClass: theme.heading,
                          extraClass:
                            layout === 'pills'
                              ? `inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition-colors hover:opacity-90 ${theme.badge}`
                              : `flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors hover:opacity-90 ${theme.card}`,
                        });
                        const itemPadStyle = isMinimalOuter
                          ? {
                              ...(typeof style.paddingX === 'number'
                                ? {
                                    paddingLeft: `${style.paddingX}px`,
                                    paddingRight: `${style.paddingX}px`,
                                  }
                                : {}),
                              ...(typeof style.paddingY === 'number'
                                ? {
                                    paddingTop: `${style.paddingY}px`,
                                    paddingBottom: `${style.paddingY}px`,
                                  }
                                : {}),
                              ...(linkProps.style || {}),
                            }
                          : linkProps.style;
                        return (
                          <a
                            key={idx}
                            href={item.url}
                            target={isHttp && newTab ? '_blank' : undefined}
                            rel={isHttp && newTab ? 'noopener noreferrer' : undefined}
                            {...linkProps}
                            style={itemPadStyle}
                          >
                            <span className="truncate">{item.label}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              case 'stats': {
                const items = Array.isArray(props.items) ? props.items : [];
                return (
                  <div key={block.id} className={wrapperClass} style={inlineColors}>
                    <div className="grid grid-cols-2 gap-4">
                      {items.map((stat, idx) => (
                        <div key={idx} className="space-y-1">
                          <p
                            {...slot('value', {
                              fontClass: 'font-heading',
                              sizeClass: 'text-2xl',
                              emScale: 'text-[1em]',
                              weightClass: 'font-bold',
                              colorClass: theme.heading,
                            })}
                          >
                            {stat.value}
                          </p>
                          <p
                            {...slot('label', {
                              sizeClass: 'text-xs',
                              emScale: 'text-[0.65em]',
                              colorClass: theme.muted,
                            })}
                          >
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              case 'projects':
                return (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    <h2
                      className={`${typo.headingFont} ${typo.sizeClass('text-lg')} ${typo.weightClass('font-semibold')} ${typo.headingColor}`}
                    >
                      {props.title || 'Selected Projects'}
                    </h2>
                    <div
                      className={`mt-4 grid gap-4 ${
                        props.columns === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'
                      }`}
                    >
                      {projects.map((project, idx) => (
                        <article
                          key={project._id || idx}
                          className={`flex flex-col justify-between rounded-xl border p-4 ${theme.card}`}
                        >
                          <div>
                            {isSafeHttpUrl(project.image) && (
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                className="mb-3 h-36 w-full rounded-lg object-cover"
                              />
                            )}
                            <h3
                              className={`${typo.headingFont} ${typo.sizeClass('text-base')} ${typo.weightClass('font-semibold')} ${typo.headingColor}`}
                            >
                              {project.title}
                            </h3>
                            {project.description && (
                              <p
                                className={`mt-1.5 leading-relaxed ${typo.sizeClass('text-xs', 'text-[0.85em]')} ${typo.mutedColor}`}
                              >
                                {project.description}
                              </p>
                            )}
                            {project.technologies?.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {project.technologies.map((tech, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className={`rounded border px-2 py-0.5 text-[11px] ${theme.badge}`}
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          {(isSafeHttpUrl(project.githubUrl) || isSafeHttpUrl(project.liveUrl)) && (
                            <div className="mt-4 flex gap-4 pt-2 text-xs font-medium">
                              {isSafeHttpUrl(project.githubUrl) && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`inline-flex items-center gap-1 ${typo.mutedColor} hover:underline`}
                                >
                                  <Github className="h-3.5 w-3.5" />
                                  Code
                                </a>
                              )}
                              {isSafeHttpUrl(project.liveUrl) && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`inline-flex items-center gap-1 ${typo.accentColor} hover:underline`}
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  Live
                                </a>
                              )}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </section>
                );

              case 'skills':
                return Object.keys(groupedSkills).length > 0 ? (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    <h2
                      className={`${typo.headingFont} ${typo.sizeClass('text-lg')} ${typo.weightClass('font-semibold')} ${typo.headingColor}`}
                    >
                      {props.title || 'Skills & Stack'}
                    </h2>
                    <div className="mt-4 space-y-3">
                      {Object.entries(groupedSkills).map(([category, items]) => (
                        <div key={category}>
                          <p
                            className={`${typo.sizeClass('text-xs', 'text-[0.8em]')} ${typo.weightClass('font-semibold')} uppercase tracking-wider ${typo.mutedColor}`}
                          >
                            {category}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {items.map((skill, idx) => (
                              <span
                                key={idx}
                                className={`rounded-md border px-2.5 py-1 ${typo.sizeClass('text-xs', 'text-[0.85em]')} ${theme.badge}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null;

              case 'experience':
                return experience.length > 0 ? (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    <h2
                      className={`flex items-center gap-2 ${typo.headingFont} ${typo.sizeClass('text-lg')} ${typo.weightClass('font-semibold')} ${typo.headingColor}`}
                    >
                      <Briefcase className={`h-4 w-4 ${typo.accentColor}`} />
                      {props.title || 'Experience'}
                    </h2>
                    <div className="mt-4 space-y-4">
                      {experience.map((exp, idx) => (
                        <div key={idx} className={`border-b pb-3 last:border-b-0 last:pb-0 ${theme.divider}`}>
                          <p className={`${typo.weightClass('font-medium')} ${typo.headingColor}`}>
                            {exp.jobTitle}
                          </p>
                          <p className={`${typo.sizeClass('text-xs', 'text-[0.8em]')} ${typo.accentColor}`}>
                            {exp.company} {exp.startDate ? `· ${exp.startDate} – ${exp.endDate || 'Present'}` : ''}
                          </p>
                          {exp.description && (
                            <p
                              className={`mt-1.5 leading-relaxed ${typo.sizeClass('text-xs', 'text-[0.85em]')} ${typo.mutedColor}`}
                            >
                              {exp.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null;

              case 'education':
                return education.length > 0 ? (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    <h2
                      className={`flex items-center gap-2 ${typo.headingFont} ${typo.sizeClass('text-lg')} ${typo.weightClass('font-semibold')} ${typo.headingColor}`}
                    >
                      <GraduationCap className={`h-4 w-4 ${typo.accentColor}`} />
                      {props.title || 'Education'}
                    </h2>
                    <div className="mt-4 space-y-3">
                      {education.map((edu, idx) => (
                        <div key={idx} className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className={`${typo.weightClass('font-medium')} ${typo.headingColor}`}>
                              {edu.institution}
                            </p>
                            <p className={`${typo.sizeClass('text-xs', 'text-[0.85em]')} ${typo.mutedColor}`}>
                              {edu.degree}
                              {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                            </p>
                          </div>
                          {(edu.startYear || edu.endYear) && (
                            <span className={`${typo.sizeClass('text-xs', 'text-[0.85em]')} ${typo.mutedColor}`}>
                              {edu.startYear} — {edu.endYear || 'Present'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null;

              case 'socials':
                return (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    {props.title && (
                      <h2
                        className={`mb-3 ${typo.headingFont} ${typo.sizeClass('text-sm')} ${typo.weightClass('font-semibold')} uppercase tracking-wider ${typo.mutedColor}`}
                      >
                        {props.title}
                      </h2>
                    )}
                    <SocialLinks
                      socialLinks={portfolio?.socialLinks}
                      theme={theme}
                      align={style.align}
                    />
                  </section>
                );

              case 'navbar': {
                const links = Array.isArray(props.links) ? props.links : [];
                return (
                  <nav key={block.id} className={wrapperClass} style={inlineColors}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span
                        {...slot('brandText', {
                          fontClass: 'font-heading',
                          sizeClass: 'text-base',
                          emScale: 'text-[1.15em]',
                          weightClass: 'font-bold',
                          colorClass: theme.heading,
                        })}
                      >
                        {props.brandText || portfolio?.personalInfo?.name || portfolio?.username}
                      </span>
                      <div className="flex flex-wrap items-center gap-4">
                        {links.map((item, idx) =>
                          isSafeNavUrl(item.url) ? (
                            <a
                              key={idx}
                              href={item.url}
                              target={isSafeHttpUrl(item.url) ? '_blank' : undefined}
                              rel={isSafeHttpUrl(item.url) ? 'noopener noreferrer' : undefined}
                              {...slot('links', {
                                sizeClass: 'text-xs',
                                emScale: 'text-[0.9em]',
                                weightClass: 'font-medium',
                                colorClass: theme.muted,
                                extraClass: 'hover:underline',
                              })}
                            >
                              {item.label}
                            </a>
                          ) : null
                        )}
                        {props.ctaLabel && isSafeNavUrl(props.ctaUrl) && (
                          <a
                            href={props.ctaUrl}
                            target={isSafeHttpUrl(props.ctaUrl) ? '_blank' : undefined}
                            rel={isSafeHttpUrl(props.ctaUrl) ? 'noopener noreferrer' : undefined}
                            {...slot('ctaLabel', {
                              sizeClass: 'text-xs',
                              emScale: 'text-[0.9em]',
                              weightClass: 'font-medium',
                              forceColor: true,
                              extraClass: `rounded-lg px-3 py-1.5 ${theme.btn}`,
                            })}
                          >
                            {props.ctaLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  </nav>
                );
              }

              case 'carousel':
                return (
                  <section key={block.id} className={wrapperClass} style={inlineColors}>
                    <PortfolioCarousel
                      title={props.title}
                      slides={props.slides || []}
                      autoPlay={Boolean(props.autoPlay)}
                      headingClass={typo.headingColor}
                      mutedClass={typo.mutedColor}
                      dividerClass={theme.divider}
                      titleSlot={slot('title', {
                        fontClass: 'font-heading',
                        sizeClass: 'text-lg',
                        emScale: 'text-[1em]',
                        weightClass: 'font-semibold',
                        colorClass: theme.heading,
                      })}
                      slideTitleSlot={slot('slideTitle', {
                        fontClass: 'font-heading',
                        sizeClass: 'text-sm',
                        emScale: 'text-[0.95em]',
                        weightClass: 'font-semibold',
                      })}
                      slideCaptionSlot={slot('slideCaption', {
                        sizeClass: 'text-xs',
                        emScale: 'text-[0.8em]',
                        extraClass: 'mt-0.5 text-zinc-300',
                      })}
                    />
                  </section>
                );

              case 'footer': {
                const links = Array.isArray(props.links) ? props.links : [];
                return (
                  <footer key={block.id} className={wrapperClass} style={inlineColors}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p
                          {...slot('brandName', {
                            fontClass: 'font-heading',
                            sizeClass: 'text-sm',
                            emScale: 'text-[1.05em]',
                            weightClass: 'font-semibold',
                            colorClass: theme.heading,
                          })}
                        >
                          {props.brandName || portfolio?.personalInfo?.name || portfolio?.username}
                        </p>
                        <p
                          {...slot('copyright', {
                            sizeClass: 'text-xs',
                            emScale: 'text-[0.85em]',
                            colorClass: theme.muted,
                          })}
                        >
                          {props.copyright || `© ${new Date().getFullYear()} All rights reserved.`}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        {links.map((item, idx) =>
                          isSafeNavUrl(item.url) ? (
                            <a
                              key={idx}
                              href={item.url}
                              target={isSafeHttpUrl(item.url) ? '_blank' : undefined}
                              rel={isSafeHttpUrl(item.url) ? 'noopener noreferrer' : undefined}
                              {...slot('links', {
                                sizeClass: 'text-xs',
                                emScale: 'text-[0.85em]',
                                colorClass: theme.muted,
                                extraClass: 'hover:underline',
                              })}
                            >
                              {item.label}
                            </a>
                          ) : null
                        )}
                        {props.showSocials !== false && (
                          <SocialLinks socialLinks={portfolio?.socialLinks} theme={theme} align={style.align} />
                        )}
                      </div>
                    </div>
                  </footer>
                );
              }

              case 'divider': {
                const heightClass =
                  props.height === 'lg' ? 'py-8' : props.height === 'sm' ? 'py-2' : 'py-5';
                return (
                  <div key={block.id} className={heightClass}>
                    {props.showLine !== false && <hr className={`border-t ${theme.divider}`} />}
                  </div>
                );
              }

              default:
                return null;
            }
  };

  const sortedTopLevel = [...topLevelBlocks].sort(sortByXY);

  return (
    <main
      className={`min-h-screen scroll-smooth ${theme.page}`}
      style={pageBg ? { backgroundColor: pageBg } : undefined}
    >
      <div className="p-0">
        <div
          className="relative mx-auto flex w-full max-w-[1000px] flex-col gap-4 md:block md:min-h-[var(--canvas-h)]"
          style={{ '--canvas-h': `${canvasHeight}px` }}
        >
          {sortedTopLevel.map((block) => {
            const f = block.frame || { x: 32, y: 32, w: 936, h: 180, z: 1 };
            const posStyle = {
              '--bx': `${(f.x / 1000) * 100}%`,
              '--by': `${f.y}px`,
              '--bw': `${(f.w / 1000) * 100}%`,
              '--bh': `${f.h}px`,
              '--bz': f.z ?? 1,
              opacity: (block.style?.opacity ?? 100) / 100,
            };
            const posClass =
              'flex flex-col md:absolute md:left-[var(--bx)] md:top-[var(--by)] md:w-[var(--bw)] md:min-h-[var(--bh)] md:z-[var(--bz)]';

            if (block.type === 'section') {
              const { props, style, wrapperClass, boxStyle, typo } = getSurfaceMeta(block);
              const safeId = sanitizeSectionId(props.sectionId);
              const children = [...(childrenBySection.get(block.id) || [])].sort(sortByXY);

              return (
                <section
                  key={block.id}
                  id={safeId}
                  style={{
                    ...posStyle,
                    ...boxStyle,
                  }}
                  className={`relative scroll-mt-20 ${posClass} ${wrapperClass}`}
                >
                  {props.showTitle !== false && props.title && (() => {
                    const secTitleSlot = resolveSlotStyling(style, 'title', theme, {
                      fontClass: 'font-heading',
                      sizeClass: 'text-lg',
                      emScale: 'text-[1em]',
                      weightClass: 'font-bold',
                      colorClass: theme.heading,
                      extraClass: 'mb-4',
                    });
                    return (
                      <h2
                        className={secTitleSlot.className}
                        style={{ ...getBlockTextStyle(style), ...(secTitleSlot.style || {}) }}
                      >
                        {props.title}
                      </h2>
                    );
                  })()}
                  <div className="flex flex-col gap-3 md:static">
                    {children.map((child) => {
                      const cf = child.frame || {
                        x: f.x + 24,
                        y: f.y + 56,
                        w: Math.max(200, f.w - 48),
                        h: 160,
                        z: 2,
                      };
                      const relX = cf.x - f.x;
                      const relY = cf.y - f.y;
                      const safeW = Math.max(1, f.w);
                      return (
                        <div
                          key={child.id}
                          style={{
                            '--cx': `${(relX / safeW) * 100}%`,
                            '--cy': `${relY}px`,
                            '--cw': `${(cf.w / safeW) * 100}%`,
                            '--ch': `${cf.h}px`,
                            '--cz': cf.z ?? 2,
                            opacity: (child.style?.opacity ?? 100) / 100,
                          }}
                          className="flex flex-col md:absolute md:left-[var(--cx)] md:top-[var(--cy)] md:w-[var(--cw)] md:min-h-[var(--ch)] md:z-[var(--cz)]"
                        >
                          {renderBlockInner(child)}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            }

            return (
              <div key={block.id} style={posStyle} className={posClass}>
                {renderBlockInner(block)}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default BentoBlocksRenderer;
