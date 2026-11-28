import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ENV } from '../../constants/config';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolio } from '../../hooks/usePortfolio';
import { extractApiError } from '../../utils/formatters';
import { usernameSchema } from '../../utils/validators';
import Button from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

const createSchema = z.object({
  username: usernameSchema,
  name: z.string().trim().min(2, 'Display name must be at least 2 characters').max(120),
  occupation: z.string().trim().max(120).optional().default(''),
  templateId: z.string().optional().default(''),
});

export function CreatePortfolioModal({ isOpen, onClose, onCreated }) {
  const { user } = useAuth();
  const { templates, createPortfolio } = usePortfolio();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: {
      username: '',
      name: user?.name || '',
      occupation: '',
      templateId: templates[0]?._id || '',
    },
  });

  const watchedUsername = watch('username');

  const onSubmit = async (values) => {
    try {
      const payload = {
        username: values.username,
        personalInfo: {
          name: values.name,
          occupation: values.occupation,
          email: user?.email || '',
        },
      };
      if (values.templateId) {
        payload.templateId = values.templateId;
      }

      const created = await createPortfolio(payload);
      toast.success('Portfolio created!');
      if (onCreated) onCreated(created);
      onClose();
    } catch (err) {
      const apiErr = extractApiError(err, 'Failed to create portfolio');
      setError('root', { message: apiErr.message });
      toast.error(apiErr.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Your Portfolio"
      description="Choose a unique subdomain and template to get started."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="portfolio-username"
          label="Subdomain Username"
          placeholder="eswar"
          hint={`Your portfolio URL: https://${watchedUsername || 'username'}.${ENV.MAIN_DOMAIN}`}
          error={errors.username?.message}
          {...register('username')}
        />

        <Input
          id="portfolio-name"
          label="Display Name"
          placeholder="Eswar Rao"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          id="portfolio-occupation"
          label="Professional Title"
          placeholder="Full-Stack Developer"
          error={errors.occupation?.message}
          {...register('occupation')}
        />

        {templates.length > 0 && (
          <div className="space-y-1.5">
            <label htmlFor="portfolio-template" className="block text-sm font-medium text-text-primary">
              Initial Template
            </label>
            <select
              id="portfolio-template"
              className="w-full rounded-lg border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
              {...register('templateId')}
            >
              {templates.map((tpl) => (
                <option key={tpl._id} value={tpl._id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {errors.root?.message && (
          <div className="rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-status-error">
            {errors.root.message}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create Portfolio
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default CreatePortfolioModal;
