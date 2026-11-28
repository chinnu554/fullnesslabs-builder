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

export const createPortfolioSchema = z
  .object({
    username: usernameSchema,
    templateId: objectIdSchema.optional(),
    personalInfo: personalInfoSchema.optional(),
    socialLinks: socialLinksSchema.optional(),
    seo: seoSchema.optional(),
    education: z.array(educationEntrySchema).max(20).optional(),
    experience: z.array(experienceEntrySchema).max(20).optional(),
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
