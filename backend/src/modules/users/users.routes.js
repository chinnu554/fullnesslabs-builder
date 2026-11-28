import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import authorize from '../../middleware/authorize.js';
import validate from '../../middleware/validate.js';
import { USER_ROLES } from '../../config/constants.js';
import { getAllUsers, getMe, updateMe } from './users.controller.js';
import { updateProfileSchema } from './users.validator.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', validate({ body: updateProfileSchema }), updateMe);
router.get('/', authorize(USER_ROLES.ADMIN), getAllUsers);

export default router;
