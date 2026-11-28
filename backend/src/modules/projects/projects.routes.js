import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import verifyCsrfForCookies from '../../middleware/csrf.js';
import validate from '../../middleware/validate.js';
import { create, getAll, getOne, remove, update } from './projects.controller.js';
import {
  createProjectSchema,
  projectIdParamSchema,
  updateProjectSchema,
} from './projects.validator.js';

const router = Router();

router.use(authenticate, verifyCsrfForCookies);

router.post('/', validate({ body: createProjectSchema }), create);
router.get('/', getAll);
router.get('/:projectId', validate({ params: projectIdParamSchema }), getOne);
router.patch(
  '/:projectId',
  validate({ params: projectIdParamSchema, body: updateProjectSchema }),
  update
);
router.delete('/:projectId', validate({ params: projectIdParamSchema }), remove);

export default router;
