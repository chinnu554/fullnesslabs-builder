import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import verifyCsrfForCookies from '../../middleware/csrf.js';
import { publish, status, unpublish } from './publishing.controller.js';

const router = Router();

router.use(authenticate, verifyCsrfForCookies);

router.post('/publish', publish);
router.post('/unpublish', unpublish);
router.get('/status', status);

export default router;
