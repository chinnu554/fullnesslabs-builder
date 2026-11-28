import AppError from '../../utils/AppError.js';
import Template from './template.model.js';

export const DEFAULT_TEMPLATES = Object.freeze([
  {
    name: 'Modern Dark',
    slug: 'modern-dark',
    description:
      'Sleek dark-themed portfolio layout with high-contrast typography and project showcase cards.',
    thumbnail: 'https://fullnesslabs.online/templates/modern-dark.png',
    category: 'creative',
    isActive: true,
  },
  {
    name: 'Minimal Light',
    slug: 'minimal-light',
    description:
      'Clean, whitespace-focused light theme designed for readability and timeless presentation.',
    thumbnail: 'https://fullnesslabs.online/templates/minimal-light.png',
    category: 'minimal',
    isActive: true,
  },
  {
    name: 'Developer Pro',
    slug: 'developer-pro',
    description:
      'Engineering-focused layout highlighting technical stack, GitHub repositories, and live demos.',
    thumbnail: 'https://fullnesslabs.online/templates/developer-pro.png',
    category: 'developer',
    isActive: true,
  },
]);

export async function listActiveTemplates() {
  return Template.find({ isActive: true }).sort({ createdAt: 1 }).lean();
}

export async function getActiveTemplateBySlug(slug) {
  const template = await Template.findOne({
    slug: slug.toLowerCase(),
    isActive: true,
  }).lean();

  if (!template) {
    throw new AppError('Template not found', 404);
  }

  return template;
}

export async function seedDefaultTemplates() {
  const operations = DEFAULT_TEMPLATES.map((tpl) => ({
    updateOne: {
      filter: { slug: tpl.slug },
      update: { $setOnInsert: tpl },
      upsert: true,
    },
  }));

  await Template.bulkWrite(operations);
  return listActiveTemplates();
}
