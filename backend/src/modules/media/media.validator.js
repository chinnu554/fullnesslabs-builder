import { z } from 'zod';
import { objectIdSchema } from '../../utils/validators.js';

export const uploadMediaBodySchema = z
  .object({
    purpose: z.enum(['profile', 'project', 'general']).optional().default('general'),
  })
  .strict();

export const mediaIdParamSchema = z
  .object({
    mediaId: objectIdSchema,
  })
  .strict();
