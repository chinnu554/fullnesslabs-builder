import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  updateProject,
} from './projects.service.js';

export const create = asyncHandler(async (req, res) => {
  const project = await createProject(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project created successfully',
    data: { project },
  });
});

export const getAll = asyncHandler(async (req, res) => {
  const projects = await listProjects(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Projects retrieved successfully',
    data: { projects },
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const project = await getProjectById(req.user.id, req.params.projectId);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project retrieved successfully',
    data: { project },
  });
});

export const update = asyncHandler(async (req, res) => {
  const project = await updateProject(req.user.id, req.params.projectId, req.body);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project updated successfully',
    data: { project },
  });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteProject(req.user.id, req.params.projectId);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Project deleted successfully',
    data: {},
  });
});
