import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { extractApiError } from '../../utils/formatters';
import { registerSchema } from '../../utils/validators';

export function Register() {
  const { register: registerAccount, login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      await login({
        email: values.email,
        password: values.password,
      });

      toast.success('Account created! Welcome to Fullness Labs.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiErr = extractApiError(err, 'Registration failed');
      setError('root', { message: apiErr.message });
      toast.error(apiErr.message);
    }
  };

  return (
    <Card className="p-7">
      <SEO title="Create Account — Fullness Labs" />
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-text-primary">Create your account</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Claim your subdomain and build your portfolio in minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="name"
          label="Full Name"
          placeholder="Eswar"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="eswar@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          id="password"
          label="Password"
          type="password"
          placeholder="Min 8 chars, upper, lower & number"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          id="confirmPassword"
          label="Confirm Password"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {errors.root?.message && (
          <div className="rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-status-error">
            {errors.root.message}
          </div>
        )}

        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-accent-primary hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}

export default Register;
