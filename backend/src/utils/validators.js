import { z } from 'zod';
import { RESERVED_USERNAMES, USERNAME_REGEX } from '../config/constants.js';

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format');

export const optionalHttpUrlSchema = z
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
    { message: 'Must be a valid http or https URL' }
  );

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username cannot exceed 30 characters')
  .refine((val) => USERNAME_REGEX.test(val) && !val.includes('--'), {
    message:
      'Username must contain only lowercase letters, numbers, and single hyphens, and cannot start or end with a hyphen',
  })
  .refine((val) => !RESERVED_USERNAMES.includes(val), {
    message: 'This username is reserved and cannot be used',
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Invalid email address')
  .max(254, 'Email cannot exceed 254 characters');
