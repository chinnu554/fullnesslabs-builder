import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  FolderKanban,
  Github,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { usePortfolio } from '../../hooks/usePortfolio';
import { mediaService } from '../../services/media.service';
import { projectService } from '../../services/project.service';
import { extractApiError } from '../../utils/formatters';
import { projectSchema } from '../../utils/validators';
import CreatePortfolioModal from '../../components/dashboard/CreatePortfolioModal';
import Button from '../../components/ui/Button';
import { Badge, Card, Skeleton } from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Input';
import { EmptyState, Modal } from '../../components/ui/Modal';

export function Projects() {
  const { portfolio, projects, setProjects, isLoading } = usePortfolio();
  const [createPortfolioOpen, setCreatePortfolioOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [techInput, setTechInput] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: '',
      description: '',
      image: '',
      technologies: [],
      githubUrl: '',
      liveUrl: '',
      displayOrder: 0,
    },
  });

  const watchedImage = watch('image');

  const openCreateModal = () => {
    setEditingProject(null);
    setTechInput('');
    reset({
      title: '',
      description: '',
      image: '',
      technologies: [],
      githubUrl: '',
      liveUrl: '',
      displayOrder: projects.length,
    });
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setTechInput((project.technologies || []).join(', '));
    reset({
      title: project.title || '',
      description: project.description || '',
      image: project.image || '',
      technologies: project.technologies || [],
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
      displayOrder: project.displayOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const media = await mediaService.upload(file, 'project');
      setValue('image', media.url, { shouldValidate: true });
      toast.success('Project image uploaded');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to upload image').message);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const onSubmit = async (values) => {
    const parsedTechnologies = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...values,
      technologies: parsedTechnologies,
    };

    try {
      if (editingProject) {
        const updated = await projectService.update(editingProject._id, payload);
        setProjects((prev) =>
          prev
            .map((p) => (p._id === updated._id ? updated : p))
            .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        );
        toast.success('Project updated');
      } else {
        const created = await projectService.create(payload);
        setProjects((prev) =>
          [...prev, created].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        );
        toast.success('Project created');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save project').message);
    }
  };

  const handleReorder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const current = projects[index];
    const target = projects[targetIndex];
    const currentOrder = current.displayOrder ?? index;
    const targetOrder = target.displayOrder ?? targetIndex;

    const nextOrderCurrent = currentOrder === targetOrder ? targetIndex : targetOrder;
    const nextOrderTarget = currentOrder === targetOrder ? index : currentOrder;

    try {
      const [updatedCurrent, updatedTarget] = await Promise.all([
        projectService.update(current._id, { displayOrder: nextOrderCurrent }),
        projectService.update(target._id, { displayOrder: nextOrderTarget }),
      ]);

      setProjects((prev) =>
        prev
          .map((p) => {
            if (p._id === updatedCurrent._id) return updatedCurrent;
            if (p._id === updatedTarget._id) return updatedTarget;
            return p;
          })
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      );
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reorder projects').message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectService.remove(deleteTarget._id);
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success('Project deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete project').message);
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  if (!portfolio) {
    return (
      <>
        <EmptyState
          icon={FolderKanban}
          title="Create your portfolio first"
          description="Projects belong to your portfolio. Set up your portfolio before adding projects."
          action={<Button onClick={() => setCreatePortfolioOpen(true)}>Create Portfolio</Button>}
        />
        <CreatePortfolioModal
          isOpen={createPortfolioOpen}
          onClose={() => setCreatePortfolioOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Projects</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Showcase your best work with tech tags, screenshots, and repository links.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Add your first project to highlight your engineering skills and live builds."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add First Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project, idx) => (
            <Card key={project._id} className="flex flex-col justify-between">
              <div>
                {project.image && (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="mb-4 h-44 w-full rounded-lg border border-border-subtle object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-heading text-lg font-semibold text-text-primary">
                    {project.title}
                  </h2>
                  <Badge>Order {project.displayOrder ?? idx}</Badge>
                </div>
                {project.description && (
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {project.description}
                  </p>
                )}
                {project.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech, tIdx) => (
                      <Badge key={`${tech}-${tIdx}`} variant="accent">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                <div className="flex items-center gap-3 text-xs">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-accent-primary hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(idx, -1)}
                    aria-label="Move project up"
                    className="rounded-lg p-1.5 text-text-secondary hover:bg-zinc-800 hover:text-text-primary disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === projects.length - 1}
                    onClick={() => handleReorder(idx, 1)}
                    aria-label="Move project down"
                    className="rounded-lg p-1.5 text-text-secondary hover:bg-zinc-800 hover:text-text-primary disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    aria-label="Edit project"
                    className="rounded-lg p-1.5 text-text-secondary hover:bg-zinc-800 hover:text-text-primary"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    aria-label="Delete project"
                    className="rounded-lg p-1.5 text-status-error hover:bg-status-error/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Add Project'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="proj-title"
            label="Project Title"
            placeholder="Edge Tenant Router"
            error={errors.title?.message}
            {...register('title')}
          />

          <Textarea
            id="proj-desc"
            label="Description"
            rows={3}
            placeholder="Describe what you built, the architecture, and impact..."
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text-primary">Project Thumbnail</label>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-primary hover:underline">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingImage ? 'Uploading...' : 'Upload Image'}
                </span>
              </label>
            </div>
            <Input
              id="proj-image"
              placeholder="https://res.cloudinary.com/..."
              error={errors.image?.message}
              {...register('image')}
            />
            {watchedImage && (
              <img
                src={watchedImage}
                alt="Preview"
                className="h-28 w-full rounded-lg border border-border-subtle object-cover"
              />
            )}
          </div>

          <Input
            id="proj-tech"
            label="Technologies (comma-separated)"
            placeholder="React, Node.js, MongoDB"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="proj-github"
              label="GitHub URL"
              placeholder="https://github.com/..."
              error={errors.githubUrl?.message}
              {...register('githubUrl')}
            />
            <Input
              id="proj-live"
              label="Live Demo URL"
              placeholder="https://..."
              error={errors.liveUrl?.message}
              {...register('liveUrl')}
            />
          </div>

          <Input
            id="proj-order"
            label="Display Order"
            type="number"
            min="0"
            error={errors.displayOrder?.message}
            {...register('displayOrder')}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editingProject ? 'Update Project' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={deleting} onClick={handleDelete}>
            Delete Project
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default Projects;
