import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  MONGODB_DATABASE_NAME: z.string().min(1).default('fullness_labs'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default('7d'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  MAIN_DOMAIN: z.string().min(1).default('fullnesslabs.online'),
  API_URL: z.string().url().default('https://api.fullnesslabs.online'),
  CLIENT_URL: z.string().url().default('https://fullnesslabs.online'),
  DASHBOARD_URL: z.string().url().default('https://app.fullnesslabs.online'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
});

export function loadEnvironment(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;

  if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
    throw new Error('Invalid environment configuration: JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different');
  }

  if (data.NODE_ENV === 'production') {
    if (data.JWT_ACCESS_SECRET.length < 32 || data.JWT_REFRESH_SECRET.length < 32) {
      throw new Error('Invalid environment configuration: JWT secrets must be at least 32 characters in production');
    }
    if (!data.CLOUDINARY_CLOUD_NAME || !data.CLOUDINARY_API_KEY || !data.CLOUDINARY_API_SECRET) {
      throw new Error('Invalid environment configuration: Cloudinary credentials are required in production');
    }
  }

  return Object.freeze({
    ...data,
    MAIN_DOMAIN: data.MAIN_DOMAIN.toLowerCase().trim(),
    isProduction: data.NODE_ENV === 'production',
    isDevelopment: data.NODE_ENV === 'development',
    isTest: data.NODE_ENV === 'test',
  });
}

const env = loadEnvironment();

export default env;
