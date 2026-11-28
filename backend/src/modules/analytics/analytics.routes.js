import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import validate from '../../middleware/validate.js';
import { getAnalytics, getOverview } from './analytics.controller.js';
import { analyticsQuerySchema } from './analytics.validator.js';

const router = Router();

router.use(authenticate);

router.get('/me', validate({ query: analyticsQuerySchema }), getAnalytics);
router.get('/me/overview', getOverview);

export default router;
