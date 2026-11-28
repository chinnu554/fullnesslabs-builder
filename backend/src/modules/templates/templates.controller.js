import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { getActiveTemplateBySlug, listActiveTemplates } from './templates.service.js';

export const getTemplates = asyncHandler(async (_req, res) => {
  const templates = await listActiveTemplates();

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Templates retrieved successfully',
    data: { templates },
  });
});

export const getTemplateBySlug = asyncHandler(async (req, res) => {
  const template = await getActiveTemplateBySlug(req.params.slug);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Template retrieved successfully',
    data: { template },
  });
});
