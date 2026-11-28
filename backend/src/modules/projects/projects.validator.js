import { z } from 'zod';
import { objectIdSchema, optionalHttpUrlSchema } from '../../utils/validators.js';

export const projectIdParamSchema = z
  .object({
    projectId: objectIdSchema,
  })
  .strict();

export const createProjectSchema = z
  .object({
    title: z.string().trim().min(1, 'Project title is required').max(120),
    description: z.string().trim().max(3000).optional().default(''),
    image: optionalHttpUrlSchema.optional().default(''),
    technologies: z
      .array(z.string().trim().min(1).max(50))
      .max(30, 'Cannot exceed 30 technologies')
      .optional()
      .default([]),
    githubUrl: optionalHttpUrlSchema.optional().default(''),
    liveUrl: optionalHttpUrlSchema.optional().default(''),
    displayOrder: z.number().int().min(0).max(10000).optional().default(0),
  })
  .strict();

export const updateProjectSchema = z
  .object({
    title: z.string().trim().min(1, 'Project title cannot be empty').max(120).optional(),
    description: z.string().trim().max(3000).optional(),
    image: optionalHttpUrlSchema.optional(),
    technologies: z
      .array(z.string().trim().min(1).max(50))
      .max(30, 'Cannot exceed 30 technologies')
      .optional(),
    githubUrl: optionalHttpUrlSchema.optional(),
    liveUrl: optionalHttpUrlSchema.optional(),
    displayOrder: z.number().int().min(0).max(10000).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
