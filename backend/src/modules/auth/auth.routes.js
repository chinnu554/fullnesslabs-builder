import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import verifyCsrfForCookies from '../../middleware/csrf.js';
import { authLimiter } from '../../middleware/rateLimiter.js';
import validate from '../../middleware/validate.js';
import { login, logout, me, refresh, register } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
router.post('/refresh', authLimiter, verifyCsrfForCookies, refresh);
router.post('/logout', verifyCsrfForCookies, logout);
router.get('/me', authenticate, me);

export default router;
