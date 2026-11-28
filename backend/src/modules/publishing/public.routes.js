import { Router } from 'express';
import { z } from 'zod';
import { optionalAuthenticate } from '../../middleware/authenticate.js';
import { publicLimiter } from '../../middleware/rateLimiter.js';
import tenantResolver from '../../middleware/tenantResolver.js';
import validate from '../../middleware/validate.js';
import { usernameSchema } from '../../utils/validators.js';
import {
  getPublicPortfolio,
  getPublicPortfolioByUsername,
} from './publishing.controller.js';

const router = Router();

const usernameParamSchema = z.object({ username: usernameSchema }).strict();

router.get('/portfolio', publicLimiter, optionalAuthenticate, tenantResolver, getPublicPortfolio);
router.get(
  '/portfolios/:username',
  publicLimiter,
  optionalAuthenticate,
  validate({ params: usernameParamSchema }),
  getPublicPortfolioByUsername
);

export default router;
