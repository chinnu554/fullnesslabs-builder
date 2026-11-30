import { z } from 'zod';
import {
  emailSchema,
  objectIdSchema,
  optionalHttpUrlSchema,
  usernameSchema,
} from '../../utils/validators.js';

const skillSchema = z
  .object({
    name: z.string().trim().min(1, 'Skill name is required').max(60),
    category: z.string().trim().min(1).max(60).optional().default('General'),
  })
  .strict();

const personalInfoSchema = z
  .object({
    name: z.string().trim().max(120).optional(),
    occupation: z.string().trim().max(120).optional(),
    bio: z.string().trim().max(2000).optional(),
    profileImage: optionalHttpUrlSchema.optional(),
    location: z.string().trim().max(120).optional(),
    email: z.union([z.literal(''), emailSchema]).optional(),
    skills: z.array(skillSchema).max(50, 'Cannot exceed 50 skills').optional(),
  })
  .strict();

const socialLinksSchema = z
  .object({
    github: optionalHttpUrlSchema.optional(),
    linkedin: optionalHttpUrlSchema.optional(),
    instagram: optionalHttpUrlSchema.optional(),
    twitter: optionalHttpUrlSchema.optional(),
    website: optionalHttpUrlSchema.optional(),
  })
  .strict();

const seoSchema = z
  .object({
    title: z.string().trim().max(120).optional(),
    description: z.string().trim().max(320).optional(),
  })
  .strict();

const educationEntrySchema = z
  .object({
    institution: z.string().trim().min(1, 'Institution is required').max(160),
    degree: z.string().trim().min(1, 'Degree is required').max(160),
    fieldOfStudy: z.string().trim().max(160).optional().default(''),
    startYear: z.string().trim().max(20).optional().default(''),
    endYear: z.string().trim().max(20).optional().default(''),
    description: z.string().trim().max(1500).optional().default(''),
  })
  .strict();

const experienceEntrySchema = z
  .object({
    company: z.string().trim().min(1, 'Company is required').max(160),
    jobTitle: z.string().trim().min(1, 'Job title is required').max(160),
    employmentType: z.string().trim().max(60).optional().default('Full-time'),
    startDate: z.string().trim().max(40).optional().default(''),
    endDate: z.string().trim().max(40).optional().default(''),
    description: z.string().trim().max(2000).optional().default(''),
  })
  .strict();

const optionalHexColorSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || /^#[0-9A-Fa-f]{6}$/.test(val), {
    message: 'Color must be a 6-digit hex code like #09090B',
  });

const optionalNavUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (val === '' || val.startsWith('#') || val.startsWith('/')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid URL, #anchor, or /path' }
  );

const optionalSectionIdSchema = z
  .string()
  .trim()
  .max(64)
  .refine((val) => val === '' || /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(val), {
    message: 'Section ID must contain only letters, numbers, hyphens, or underscores',
  });

const blockFrameSchema = z
  .object({
    x: z.number().min(0).max(2000),
    y: z.number().min(0).max(10000),
    w: z.number().min(40).max(1000),
    h: z.number().min(24).max(3000),
    z: z.number().int().min(0).max(1000).optional().default(1),
    locked: z.boolean().optional().default(false),
  })
  .strict();

const textStyleOverrideSchema = z
  .object({
    textColor: optionalHexColorSchema.optional(),
    fontFamily: z.enum(['', 'sans', 'heading', 'serif', 'mono']).optional(),
    fontWeight: z.enum(['', 'normal', 'medium', 'semibold', 'bold']).optional(),
    italic: z.boolean().optional(),
    fontSize: z.number().min(10).max(96).nullable().optional(),
  })
  .strict();

const blockStyleSlotsSchema = z
  .object({
    title: textStyleOverrideSchema.optional(),
    subtitle: textStyleOverrideSchema.optional(),
    body: textStyleOverrideSchema.optional(),
    caption: textStyleOverrideSchema.optional(),
    label: textStyleOverrideSchema.optional(),
    value: textStyleOverrideSchema.optional(),
    brandText: textStyleOverrideSchema.optional(),
    links: textStyleOverrideSchema.optional(),
    ctaLabel: textStyleOverrideSchema.optional(),
    brandName: textStyleOverrideSchema.optional(),
    copyright: textStyleOverrideSchema.optional(),
    slideTitle: textStyleOverrideSchema.optional(),
    slideCaption: textStyleOverrideSchema.optional(),
    name: textStyleOverrideSchema.optional(),
    occupation: textStyleOverrideSchema.optional(),
    bio: textStyleOverrideSchema.optional(),
  })
  .strict();

const blockStyleSchema = z
  .object({
    align: z.enum(['left', 'center', 'right']).optional().default('left'),
    padding: z.enum(['sm', 'md', 'lg']).optional().default('md'),
    paddingX: z.number().min(0).max(120).nullable().optional().default(null),
    paddingY: z.number().min(0).max(120).nullable().optional().default(null),
    marginX: z.number().min(0).max(120).nullable().optional().default(null),
    marginY: z.number().min(0).max(120).nullable().optional().default(null),
    variant: z.enum(['default', 'card', 'accent', 'minimal']).optional().default('card'),
    radius: z.enum(['none', 'md', 'xl', '2xl']).optional().default('xl'),
    opacity: z.number().min(10).max(100).optional().default(100),
    backgroundColor: optionalHexColorSchema.optional().default(''),
    textColor: optionalHexColorSchema.optional().default(''),
    fontFamily: z.enum(['', 'sans', 'heading', 'serif', 'mono']).optional().default(''),
    fontWeight: z.enum(['', 'normal', 'medium', 'semibold', 'bold']).optional().default(''),
    italic: z.boolean().optional().default(false),
    fontSize: z.number().min(10).max(96).nullable().optional().default(null),
    slots: blockStyleSlotsSchema.optional().default({}),
  })
  .strict();

const navLinkItemSchema = z
  .object({
    label: z.string().trim().min(1).max(60),
    url: optionalNavUrlSchema,
  })
  .strict();

const carouselSlideSchema = z
  .object({
    imageUrl: optionalHttpUrlSchema.optional().default(''),
    title: z.string().trim().max(120).optional().default(''),
    caption: z.string().trim().max(300).optional().default(''),
  })
  .strict();

const blockItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    type: z.enum([
      'section',
      'hero',
      'navbar',
      'heading',
      'text',
      'image',
      'carousel',
      'button',
      'links',
      'stats',
      'projects',
      'skills',
      'experience',
      'education',
      'socials',
      'footer',
      'divider',
    ]),
    colSpan: z.union([z.literal(1), z.literal(2)]).optional().default(2),
    hidden: z.boolean().optional().default(false),
    parentId: z.string().trim().max(80).nullable().optional().default(null),
    frame: blockFrameSchema.optional(),
    props: z
      .object({
        text: z.string().trim().max(300).optional(),
        subtitle: z.string().trim().max(500).optional(),
        level: z.enum(['h2', 'h3']).optional(),
        title: z.string().trim().max(160).optional(),
        sectionId: optionalSectionIdSchema.optional(),
        showTitle: z.boolean().optional(),
        body: z.string().trim().max(3000).optional(),
        url: optionalNavUrlSchema.optional(),
        alt: z.string().trim().max(200).optional(),
        caption: z.string().trim().max(300).optional(),
        rounded: z.enum(['md', 'xl', 'full']).optional(),
        label: z.string().trim().max(80).optional(),
        openInNewTab: z.boolean().optional(),
        buttonVariant: z.enum(['solid', 'outline', 'ghost']).optional(),
        buttonSize: z.enum(['sm', 'md', 'lg']).optional(),
        buttonColor: optionalHexColorSchema.optional(),
        fullWidth: z.boolean().optional(),
        showAvatar: z.boolean().optional(),
        showLocation: z.boolean().optional(),
        showEmail: z.boolean().optional(),
        showSocials: z.boolean().optional(),
        columns: z.union([z.literal(1), z.literal(2)]).optional(),
        layout: z.enum(['list', 'pills', 'grid']).optional(),
        height: z.enum(['sm', 'md', 'lg']).optional(),
        showLine: z.boolean().optional(),
        brandText: z.string().trim().max(100).optional(),
        ctaLabel: z.string().trim().max(60).optional(),
        ctaUrl: optionalNavUrlSchema.optional(),
        links: z.array(navLinkItemSchema).max(15).optional(),
        slides: z.array(carouselSlideSchema).max(10).optional(),
        autoPlay: z.boolean().optional(),
        brandName: z.string().trim().max(120).optional(),
        copyright: z.string().trim().max(200).optional(),
        items: z
          .array(
            z
              .object({
                label: z.string().trim().min(1).max(60),
                value: z.string().trim().min(1).max(40),
              })
              .strict()
          )
          .max(6)
          .optional(),
      })
      .strict()
      .optional()
      .default({}),
    style: blockStyleSchema.optional().default({}),
  })
  .strict()
  .superRefine((item, ctx) => {
    if (
      item.type === 'image' &&
      item.props?.url &&
      !item.props.url.startsWith('http://') &&
      !item.props.url.startsWith('https://')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['props', 'url'],
        message: 'Image URL must use http:// or https://',
      });
    }
  });

export const createPortfolioSchema = z
  .object({
    username: usernameSchema,
    templateId: objectIdSchema.optional(),
    personalInfo: personalInfoSchema.optional(),
    socialLinks: socialLinksSchema.optional(),
    seo: seoSchema.optional(),
    education: z.array(educationEntrySchema).max(20).optional(),
    experience: z.array(experienceEntrySchema).max(20).optional(),
    blocks: z.array(blockItemSchema).max(60).optional(),
    layoutMode: z.enum(['bento', 'canvas']).optional(),
    canvasHeight: z.number().min(600).max(6000).optional(),
    canvasBackgroundColor: optionalHexColorSchema.optional(),
  })
  .strict();

export const updatePortfolioSchema = z
  .object({
    username: usernameSchema.optional(),
    personalInfo: personalInfoSchema.optional(),
    socialLinks: socialLinksSchema.optional(),
    seo: seoSchema.optional(),
    education: z.array(educationEntrySchema).max(20).optional(),
    experience: z.array(experienceEntrySchema).max(20).optional(),
    blocks: z.array(blockItemSchema).max(60).optional(),
    layoutMode: z.enum(['bento', 'canvas']).optional(),
    canvasHeight: z.number().min(600).max(6000).optional(),
    canvasBackgroundColor: optionalHexColorSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const selectTemplateSchema = z
  .object({
    templateId: objectIdSchema,
  })
  .strict();
