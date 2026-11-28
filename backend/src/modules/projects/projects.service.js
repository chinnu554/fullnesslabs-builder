import AppError from '../../utils/AppError.js';
import { invalidatePortfolioCache } from '../../utils/cache.js';
import Portfolio from '../portfolios/portfolio.model.js';
import Project from './project.model.js';

async function getOwnedPortfolio(userId) {
  const portfolio = await Portfolio.findOne({ userId }).select('_id username').lean();
  if (!portfolio) {
    throw new AppError('Portfolio not found. Please create a portfolio first.', 404);
  }
  return portfolio;
}

export async function createProject(userId, payload) {
  const portfolio = await getOwnedPortfolio(userId);

  const project = await Project.create({
    ...payload,
    portfolioId: portfolio._id,
  });

  invalidatePortfolioCache(portfolio.username);

  return project.toJSON();
}

export async function listProjects(userId) {
  const portfolio = await getOwnedPortfolio(userId);

  const projects = await Project.find({ portfolioId: portfolio._id })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  return projects;
}

export async function getProjectById(userId, projectId) {
  const portfolio = await getOwnedPortfolio(userId);

  const project = await Project.findOne({
    _id: projectId,
    portfolioId: portfolio._id,
  }).lean();

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  return project;
}

export async function updateProject(userId, projectId, payload) {
  const portfolio = await getOwnedPortfolio(userId);

  const project = await Project.findOneAndUpdate(
    { _id: projectId, portfolioId: portfolio._id },
    { $set: payload },
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  invalidatePortfolioCache(portfolio.username);

  return project.toJSON();
}

export async function deleteProject(userId, projectId) {
  const portfolio = await getOwnedPortfolio(userId);

  const deleted = await Project.findOneAndDelete({
    _id: projectId,
    portfolioId: portfolio._id,
  });

  if (!deleted) {
    throw new AppError('Project not found', 404);
  }

  invalidatePortfolioCache(portfolio.username);
}
