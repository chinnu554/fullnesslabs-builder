import { Router } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../utils/response.js';
import authRoutes from '../modules/auth/auth.routes.js';
import usersRoutes from '../modules/users/users.routes.js';
import portfoliosRoutes from '../modules/portfolios/portfolios.routes.js';
import projectsRoutes from '../modules/projects/projects.routes.js';
import templatesRoutes from '../modules/templates/templates.routes.js';
import publishingRoutes from '../modules/publishing/publishing.routes.js';
import publicRoutes from '../modules/publishing/public.routes.js';
import mediaRoutes from '../modules/media/media.routes.js';
import analyticsRoutes from '../modules/analytics/analytics.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Fullness Labs API is healthy',
    data: {
      status: 'ok',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/portfolios', portfoliosRoutes);
router.use('/projects', projectsRoutes);
router.use('/templates', templatesRoutes);
router.use('/publishing', publishingRoutes);
router.use('/public', publicRoutes);
router.use('/media', mediaRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
