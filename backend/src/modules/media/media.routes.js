import { Router } from 'express';
import multer from 'multer';
import authenticate from '../../middleware/authenticate.js';
import verifyCsrfForCookies from '../../middleware/csrf.js';
import { uploadLimiter } from '../../middleware/rateLimiter.js';
import validate from '../../middleware/validate.js';
import AppError from '../../utils/AppError.js';
import { deleteMedia, getMyMedia, uploadImage } from './media.controller.js';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from './media.service.js';
import { mediaIdParamSchema, uploadMediaBodySchema } from './media.validator.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(new AppError('Unsupported image type. Allowed types: JPEG, PNG, WEBP, GIF', 400));
    }
    return cb(null, true);
  },
});

const router = Router();

router.use(authenticate, verifyCsrfForCookies);

router.post(
  '/upload',
  uploadLimiter,
  upload.single('image'),
  validate({ body: uploadMediaBodySchema }),
  uploadImage
);
router.get('/', getMyMedia);
router.delete('/:mediaId', validate({ params: mediaIdParamSchema }), deleteMedia);

export default router;
