import { z } from 'zod';

export const templateSlugParamSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, 'Invalid template slug'),
  })
  .strict();
