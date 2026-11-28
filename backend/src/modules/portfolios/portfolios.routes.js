import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import verifyCsrfForCookies from '../../middleware/csrf.js';
import validate from '../../middleware/validate.js';
import {
  create,
  getMe,
  removeMe,
  updateMe,
  updateTemplate,
} from './portfolios.controller.js';
import {
  createPortfolioSchema,
  selectTemplateSchema,
  updatePortfolioSchema,
} from './portfolios.validator.js';

const router = Router();

router.use(authenticate, verifyCsrfForCookies);

router.post('/', validate({ body: createPortfolioSchema }), create);
router.get('/me', getMe);
router.patch('/me', validate({ body: updatePortfolioSchema }), updateMe);
router.delete('/me', removeMe);
router.patch('/template', validate({ body: selectTemplateSchema }), updateTemplate);

export default router;
