export const CANVAS_WIDTH = 1000;

export const FONT_FAMILY_OPTIONS = Object.freeze([
  { id: '', label: 'Theme Default', stack: '' },
  { id: 'sans', label: 'Modern Sans (Inter)', stack: 'Inter, ui-sans-serif, system-ui, sans-serif' },
  {
    id: 'heading',
    label: 'Geometric (Space Grotesk)',
    stack: "'Space Grotesk', Inter, ui-sans-serif, sans-serif",
  },
  { id: 'serif', label: 'Editorial Serif (Georgia)', stack: "Georgia, Cambria, 'Times New Roman', Times, serif" },
  {
    id: 'mono',
    label: 'Monospace (Code)',
    stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
]);

export const FONT_WEIGHT_OPTIONS = Object.freeze([
  { id: '', label: 'Theme Default', css: '' },
  { id: 'normal', label: 'Regular (400)', css: 400 },
  { id: 'medium', label: 'Medium (500)', css: 500 },
  { id: 'semibold', label: 'Semibold (600)', css: 600 },
  { id: 'bold', label: 'Bold (700)', css: 700 },
]);

export const BLOCK_TEXT_SLOTS = Object.freeze({
  navbar: [
    { key: 'brandText', label: 'Heading' },
    { key: 'links', label: 'Nav Links' },
    { key: 'ctaLabel', label: 'CTA Button' },
  ],
  heading: [
    { key: 'title', label: 'Heading' },
    { key: 'subtitle', label: 'Subtitle' },
  ],
  text: [
    { key: 'title', label: 'Title' },
    { key: 'body', label: 'Body Text' },
  ],
  image: [{ key: 'caption', label: 'Caption' }],
  carousel: [
    { key: 'title', label: 'Carousel Title' },
    { key: 'slideTitle', label: 'Slide Titles' },
    { key: 'slideCaption', label: 'Slide Captions' },
  ],
  button: [{ key: 'label', label: 'Button Label' }],
  links: [
    { key: 'title', label: 'Heading' },
    { key: 'links', label: 'Link Items' },
  ],
  stats: [
    { key: 'value', label: 'Stat Values' },
    { key: 'label', label: 'Stat Labels' },
  ],
  footer: [
    { key: 'brandName', label: 'Heading' },
    { key: 'copyright', label: 'Copyright' },
    { key: 'links', label: 'Footer Links' },
  ],
  section: [{ key: 'title', label: 'Section Heading' }],
  hero: [
    { key: 'name', label: 'Name' },
    { key: 'occupation', label: 'Role' },
    { key: 'bio', label: 'Bio' },
  ],
  projects: [{ key: 'title', label: 'Heading' }],
  skills: [{ key: 'title', label: 'Heading' }],
  experience: [{ key: 'title', label: 'Heading' }],
  education: [{ key: 'title', label: 'Heading' }],
  socials: [{ key: 'title', label: 'Heading' }],
});

export function sanitizeSectionId(raw = '') {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export const BLOCK_CATALOG = Object.freeze([
  {
    type: 'section',
    label: 'Section Group',
    description: 'Group elements with an anchor #id',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 120, w: 520, h: 180, z: 0, locked: false },
    defaultProps: {
      sectionId: 'section-1',
      title: 'Featured Section',
      showTitle: true,
    },
    defaultStyle: {
      align: 'left',
      padding: 'md',
      variant: 'default',
      radius: '2xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'links',
    label: 'Links',
    description: 'Clickable link list, pills & cards',
    category: 'Elements',
    defaultColSpan: 1,
    defaultFrame: { x: 32, y: 360, w: 360, h: 200, z: 2, locked: false },
    defaultProps: {
      title: 'Quick Links',
      layout: 'list',
      openInNewTab: true,
      links: [
        { label: 'GitHub', url: 'https://github.com' },
        { label: 'LinkedIn', url: 'https://linkedin.com' },
        { label: 'Showcase', url: '#showcase' },
      ],
    },
    defaultStyle: {
      align: 'left',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'navbar',
    label: 'Navigation Bar',
    description: 'Brand title, nav links & CTA',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 20, w: 936, h: 72, z: 5, locked: false },
    defaultProps: {
      brandText: 'Portfolio',
      ctaLabel: 'Contact',
      ctaUrl: '#contact',
      links: [
        { label: 'Projects', url: '#projects' },
        { label: 'Experience', url: '#experience' },
      ],
    },
    defaultStyle: {
      align: 'left',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'heading',
    label: 'Heading',
    description: 'Section title & subtitle',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 310, w: 600, h: 96, z: 2, locked: false },
    defaultProps: {
      text: 'Section Heading',
      subtitle: 'Add a short supporting line here.',
      level: 'h2',
    },
    defaultStyle: { align: 'left', padding: 'sm', variant: 'minimal', radius: 'xl', opacity: 100 },
  },
  {
    type: 'text',
    label: 'Text Block',
    description: 'Custom paragraph or story card',
    category: 'Elements',
    defaultColSpan: 1,
    defaultFrame: { x: 32, y: 320, w: 456, h: 180, z: 2, locked: false },
    defaultProps: {
      title: 'Currently Building',
      body: 'Share what you are working on, your design philosophy, or availability.',
    },
    defaultStyle: { align: 'left', padding: 'sm', variant: 'minimal', radius: 'xl', opacity: 100 },
  },
  {
    type: 'image',
    label: 'Image',
    description: 'Showcase photo or banner',
    category: 'Elements',
    defaultColSpan: 1,
    defaultFrame: { x: 512, y: 320, w: 456, h: 260, z: 2, locked: false },
    defaultProps: {
      url: '',
      alt: 'Portfolio visual',
      caption: '',
      rounded: 'xl',
    },
    defaultStyle: {
      align: 'center',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'carousel',
    label: 'Image Carousel',
    description: 'Interactive slide showcase',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 380, w: 936, h: 340, z: 2, locked: false },
    defaultProps: {
      title: 'Featured Showcase',
      autoPlay: false,
      slides: [
        {
          imageUrl: '',
          title: 'Highlight One',
          caption: 'Add an image URL or upload in the inspector.',
        },
        {
          imageUrl: '',
          title: 'Highlight Two',
          caption: 'Visitors can browse slides with arrows or dots.',
        },
      ],
    },
    defaultStyle: {
      align: 'left',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'button',
    label: 'Button',
    description: 'Customizable link or #section button',
    category: 'Elements',
    defaultColSpan: 1,
    defaultFrame: { x: 32, y: 520, w: 180, h: 44, z: 3, locked: false },
    defaultProps: {
      label: 'Get in Touch',
      url: 'https://fullnesslabs.online',
      openInNewTab: true,
      buttonVariant: 'solid',
      buttonSize: 'md',
      buttonColor: '',
      rounded: 'xl',
      fullWidth: true,
    },
    defaultStyle: {
      align: 'center',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'stats',
    label: 'Stats & Metrics',
    description: 'Highlight key numbers',
    category: 'Elements',
    defaultColSpan: 1,
    defaultFrame: { x: 336, y: 520, w: 340, h: 140, z: 2, locked: false },
    defaultProps: {
      items: [
        { label: 'Experience', value: '4+ yrs' },
        { label: 'Shipped', value: '20+ apps' },
      ],
    },
    defaultStyle: { align: 'center', padding: 'sm', variant: 'minimal', radius: 'xl', opacity: 100 },
  },
  {
    type: 'footer',
    label: 'Footer',
    description: 'Copyright, links & socials',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 1120, w: 936, h: 112, z: 1, locked: false },
    defaultProps: {
      brandName: 'Fullness Labs',
      copyright: '© 2026 All rights reserved.',
      showSocials: true,
      links: [
        { label: 'Top', url: '#' },
        { label: 'Projects', url: '#projects' },
      ],
    },
    defaultStyle: {
      align: 'left',
      padding: 'sm',
      variant: 'minimal',
      radius: 'xl',
      opacity: 100,
      backgroundColor: '',
      textColor: '',
    },
  },
  {
    type: 'divider',
    label: 'Divider / Spacer',
    description: 'Adjust vertical breathing room',
    category: 'Elements',
    defaultColSpan: 2,
    defaultFrame: { x: 32, y: 650, w: 936, h: 48, z: 1, locked: false },
    defaultProps: {
      height: 'md',
      showLine: true,
    },
    defaultStyle: { align: 'center', padding: 'sm', variant: 'minimal', radius: 'none', opacity: 100 },
  },
]);

export function createBlock(type, customFrame = null) {
  const def =
    BLOCK_CATALOG.find((item) => item.type === type) ||
    BLOCK_CATALOG.find((item) => item.type === 'text') ||
    BLOCK_CATALOG[0];
  const randomId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  const props = structuredClone(def.defaultProps);
  if (def.type === 'section') {
    props.sectionId = `section-${randomId.slice(0, 4)}`;
  }

  return {
    id: `blk-${type}-${randomId}`,
    type: def.type,
    colSpan: def.defaultColSpan,
    hidden: false,
    parentId: null,
    frame: customFrame ? { ...def.defaultFrame, ...customFrame } : { ...def.defaultFrame },
    props,
    style: { ...def.defaultStyle },
  };
}

export function createStarterBlocks() {
  const navbar = createBlock('navbar', { x: 32, y: 24, w: 936, h: 72, z: 5 });
  navbar.props.links = [
    { label: 'About', url: '#about' },
    { label: 'Showcase', url: '#showcase' },
  ];
  navbar.props.ctaLabel = 'Contact';
  navbar.props.ctaUrl = '#footer';

  const introSection = createBlock('section', { x: 32, y: 120, w: 936, h: 320, z: 0 });
  introSection.props.sectionId = 'about';
  introSection.props.title = 'Welcome';
  introSection.props.showTitle = true;

  const headline = createBlock('heading', { x: 56, y: 184, w: 560, h: 100, z: 2 });
  headline.parentId = introSection.id;

  const introText = createBlock('text', { x: 56, y: 300, w: 560, h: 120, z: 2 });
  introText.parentId = introSection.id;

  const metrics = createBlock('stats', { x: 640, y: 184, w: 304, h: 236, z: 2 });
  metrics.parentId = introSection.id;

  const showcaseSection = createBlock('section', { x: 32, y: 464, w: 936, h: 420, z: 0 });
  showcaseSection.props.sectionId = 'showcase';
  showcaseSection.props.title = 'Showcase';
  showcaseSection.props.showTitle = true;

  const carousel = createBlock('carousel', { x: 56, y: 528, w: 888, h: 332, z: 2 });
  carousel.parentId = showcaseSection.id;

  const footer = createBlock('footer', { x: 32, y: 912, w: 936, h: 112, z: 1 });

  return [navbar, introSection, headline, introText, metrics, showcaseSection, carousel, footer];
}

/**
 * Ensures any legacy block without explicit frame coordinates gets clean auto-laid-out coordinates
 * so switching from Bento mode to Figma Canvas mode never stacks blocks on top of each other.
 */
export function ensureBlockFrames(blocks = []) {
  const sectionIds = new Set(blocks.filter((b) => b.type === 'section').map((b) => b.id));
  let cursorY = 32;
  let colOffset = 0;
  let rowMaxH = 0;

  return blocks.map((block, idx) => {
    const safeParentId =
      block.parentId && block.type !== 'section' && sectionIds.has(block.parentId)
        ? block.parentId
        : null;

    if (block.frame && typeof block.frame.x === 'number' && typeof block.frame.w === 'number') {
      return {
        ...block,
        parentId: safeParentId,
        frame: {
          x: block.frame.x,
          y: block.frame.y,
          w: block.frame.w,
          h: block.frame.h,
          z: block.frame.z ?? idx + 1,
          locked: Boolean(block.frame.locked),
        },
      };
    }

    const def = BLOCK_CATALOG.find((item) => item.type === block.type);
    const defaultH = def?.defaultFrame?.h || 200;
    const isHalf = block.colSpan === 1;

    if (!isHalf && colOffset > 0) {
      cursorY += rowMaxH + 24;
      colOffset = 0;
      rowMaxH = 0;
    }

    const x = isHalf && colOffset === 1 ? 512 : 32;
    const w = isHalf ? 456 : 936;
    const frame = { x, y: cursorY, w, h: defaultH, z: idx + 1, locked: false };

    if (isHalf) {
      rowMaxH = Math.max(rowMaxH, defaultH);
      if (colOffset === 0) {
        colOffset = 1;
      } else {
        cursorY += rowMaxH + 24;
        colOffset = 0;
        rowMaxH = 0;
      }
    } else {
      cursorY += defaultH + 24;
    }

    return { ...block, parentId: safeParentId, frame };
  });
}

/**
 * Groups selected non-section blocks into a new Section wrapper sized around their bounding box.
 */
export function groupBlocksIntoSection(blocks = [], targetIds = [], options = {}) {
  const idSet = new Set(targetIds);
  const targets = blocks.filter((b) => idSet.has(b.id) && b.type !== 'section');

  let frame = { x: 32, y: 120, w: 520, h: 180, z: 0, locked: false };
  if (targets.length > 0) {
    const minX = Math.min(...targets.map((b) => b.frame?.x ?? 32));
    const minY = Math.min(...targets.map((b) => b.frame?.y ?? 32));
    const maxX = Math.max(...targets.map((b) => (b.frame?.x ?? 32) + (b.frame?.w ?? 400)));
    const maxY = Math.max(...targets.map((b) => (b.frame?.y ?? 32) + (b.frame?.h ?? 180)));
    const minZ = Math.min(...targets.map((b) => b.frame?.z ?? 1));

    const secX = Math.max(0, minX - 24);
    const secY = Math.max(0, minY - 60);
    const secW = Math.min(CANVAS_WIDTH - secX, Math.max(240, maxX - secX + 24));
    const secH = Math.min(3000, Math.max(160, maxY - secY + 24));
    frame = { x: secX, y: secY, w: secW, h: secH, z: Math.max(0, minZ - 1), locked: false };
  }

  const section = createBlock('section', frame);
  if (options.sectionId !== undefined) {
    section.props.sectionId = sanitizeSectionId(options.sectionId);
  }
  if (options.title !== undefined) {
    section.props.title = options.title;
  }

  const minChildZ = (section.frame.z ?? 0) + 1;
  const updated = blocks.map((b) =>
    idSet.has(b.id) && b.type !== 'section'
      ? {
          ...b,
          parentId: section.id,
          frame: { ...b.frame, z: Math.max(b.frame?.z ?? 1, minChildZ) },
        }
      : b
  );

  return { blocks: [section, ...updated], section };
}

/**
 * Releases all child components from a section and removes the section container.
 */
export function ungroupSectionBlock(blocks = [], sectionId) {
  return blocks
    .filter((b) => b.id !== sectionId)
    .map((b) => (b.parentId === sectionId ? { ...b, parentId: null } : b));
}

/**
 * Assigns (or detaches when sectionId is null/empty) a block to a Section and keeps frame/z coherent.
 */
export function assignBlockToSection(blocks = [], blockId, sectionId) {
  const section = sectionId
    ? blocks.find((b) => b.id === sectionId && b.type === 'section')
    : null;

  if (!section) {
    return blocks.map((b) => (b.id === blockId ? { ...b, parentId: null } : b));
  }

  const child = blocks.find((b) => b.id === blockId && b.type !== 'section');
  if (!child) return blocks;

  const sf = section.frame || { x: 32, y: 120, w: 936, h: 420, z: 0 };
  const cf = child.frame || { x: sf.x + 24, y: sf.y + 60, w: 400, h: 180, z: 1 };

  const nextSecX = Math.max(0, Math.min(sf.x, cf.x - 16));
  const nextSecY = Math.max(0, Math.min(sf.y, cf.y - 52));
  const nextSecMaxX = Math.max(sf.x + sf.w, cf.x + cf.w + 16);
  const nextSecMaxY = Math.max(sf.y + sf.h, cf.y + cf.h + 16);
  const nextSecFrame = {
    ...sf,
    x: nextSecX,
    y: nextSecY,
    w: Math.min(CANVAS_WIDTH - nextSecX, nextSecMaxX - nextSecX),
    h: Math.min(3000, nextSecMaxY - nextSecY),
  };

  return blocks.map((b) => {
    if (b.id === section.id) return { ...b, frame: nextSecFrame };
    if (b.id === child.id) {
      return {
        ...b,
        parentId: section.id,
        frame: { ...cf, z: Math.max(cf.z ?? 1, (sf.z ?? 0) + 1) },
      };
    }
    return b;
  });
}

/**
 * Moves a block on the XY canvas; when moving a section, translates all grouped children together.
 */
export function moveBlockGroup(snapshotBlocks = [], blockId, nextFrame) {
  const anchor = snapshotBlocks.find((b) => b.id === blockId);
  if (!anchor) return snapshotBlocks;

  if (anchor.type !== 'section') {
    return snapshotBlocks.map((b) => (b.id === blockId ? { ...b, frame: nextFrame } : b));
  }

  const dx = nextFrame.x - (anchor.frame?.x ?? 0);
  const dy = nextFrame.y - (anchor.frame?.y ?? 0);

  return snapshotBlocks.map((b) => {
    if (b.id === blockId) return { ...b, frame: nextFrame };
    if (b.parentId === blockId && b.frame) {
      return {
        ...b,
        frame: {
          ...b.frame,
          x: Math.max(0, Math.min(CANVAS_WIDTH - (b.frame.w || 80), b.frame.x + dx)),
          y: Math.max(0, Math.min(5800, b.frame.y + dy)),
        },
      };
    }
    return b;
  });
}

/**
 * Duplicates a block, or a section together with all its grouped child blocks.
 */
export function duplicateBlockGroup(blocks = [], blockId) {
  const src = blocks.find((b) => b.id === blockId);
  if (!src) return { blocks, duplicated: null };

  let nextZ = blocks.reduce((m, b) => Math.max(m, b.frame?.z || 1), 0) + 1;
  const clone = {
    ...createBlock(src.type),
    colSpan: src.colSpan,
    hidden: src.hidden,
    parentId: src.parentId || null,
    props: structuredClone(src.props || {}),
    style: { ...(src.style || {}) },
    frame: {
      ...src.frame,
      x: Math.max(0, Math.min(CANVAS_WIDTH - (src.frame?.w || 300), (src.frame?.x || 0) + 24)),
      y: (src.frame?.y || 0) + 24,
      z: nextZ++,
      locked: false,
    },
  };

  if (src.type === 'section' && clone.props?.sectionId) {
    clone.props.sectionId = sanitizeSectionId(`${clone.props.sectionId}-copy`) || clone.props.sectionId;
  }

  const clones = [clone];
  if (src.type === 'section') {
    for (const child of blocks.filter((b) => b.parentId === src.id)) {
      clones.push({
        ...createBlock(child.type),
        colSpan: child.colSpan,
        hidden: child.hidden,
        parentId: clone.id,
        props: structuredClone(child.props || {}),
        style: { ...(child.style || {}) },
        frame: {
          ...child.frame,
          x: Math.max(0, Math.min(CANVAS_WIDTH - (child.frame?.w || 200), (child.frame?.x || 0) + 24)),
          y: (child.frame?.y || 0) + 24,
          z: nextZ++,
          locked: false,
        },
      });
    }
  }

  return { blocks: [...blocks, ...clones], duplicated: clone };
}

/**
 * Removes a block (and any child blocks if it is a section).
 */
export function removeBlockGroup(blocks = [], blockId) {
  return blocks.filter((b) => b.id !== blockId && b.parentId !== blockId);
}
