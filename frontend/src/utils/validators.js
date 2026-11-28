import { z } from 'zod';
import { RESERVED_USERNAMES, USERNAME_REGEX } from '../constants/config.js';

export const optionalUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid http:// or https:// URL' }
  );

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username cannot exceed 30 characters')
  .refine((val) => USERNAME_REGEX.test(val) && !val.includes('--'), {
    message: 'Use lowercase letters, numbers, and single hyphens only',
  })
  .refine((val) => !RESERVED_USERNAMES.includes(val), {
    message: 'This subdomain is reserved',
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
        'Include uppercase, lowercase, and at least one number'
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Project title is required').max(120),
  description: z.string().trim().max(3000).optional().default(''),
  image: optionalUrlSchema.optional().default(''),
  technologies: z.array(z.string().trim().min(1).max(50)).max(30).optional().default([]),
  githubUrl: optionalUrlSchema.optional().default(''),
  liveUrl: optionalUrlSchema.optional().default(''),
  displayOrder: z.coerce.number().int().min(0).max(10000).optional().default(0),
});
