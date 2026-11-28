import { Router } from 'express';
import validate from '../../middleware/validate.js';
import { getTemplateBySlug, getTemplates } from './templates.controller.js';
import { templateSlugParamSchema } from './templates.validator.js';

const router = Router();

router.get('/', getTemplates);
router.get('/:slug', validate({ params: templateSlugParamSchema }), getTemplateBySlug);

export default router;
