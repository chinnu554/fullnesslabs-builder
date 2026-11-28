import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

const resetSchema = z
  .object({
    token: z.string().trim().min(1, 'Reset token is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Include upper, lower, and a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ForgotPassword() {
  const [notice, setNotice] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = () => {
    // Backend POST /api/v1/auth/forgot-password is not yet implemented; report transparently.
    setNotice(true);
  };

  return (
    <Card className="p-7">
      <SEO title="Forgot Password — Fullness Labs" />
      <h1 className="font-heading text-2xl font-bold text-text-primary">Forgot password</h1>
      <p className="mt-1 text-sm text-text-secondary">
        Enter your account email to request a password reset link.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="eswar@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        {notice && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Self-service password reset email delivery (<code>POST /api/v1/auth/forgot-password</code>) is not enabled on the API yet. Please contact{' '}
              <a href="mailto:support@fullnesslabs.online" className="underline">
                support@fullnesslabs.online
              </a>{' '}
              for account recovery.
            </span>
          </div>
        )}
        <Button type="submit" className="w-full">
          Send Reset Link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Remembered your password?{' '}
        <Link to="/login" className="text-accent-primary hover:underline">
          Back to Login
        </Link>
      </p>
    </Card>
  );
}

export function ResetPassword() {
  const [notice, setNotice] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetSchema) });

  const onSubmit = () => {
    setNotice(true);
  };

  return (
    <Card className="p-7">
      <SEO title="Reset Password — Fullness Labs" />
      <h1 className="font-heading text-2xl font-bold text-text-primary">Reset password</h1>
      <p className="mt-1 text-sm text-text-secondary">Choose a new strong password for your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          id="token"
          label="Reset Token"
          placeholder="Paste your reset token"
          error={errors.token?.message}
          {...register('token')}
        />
        <Input
          id="password"
          label="New Password"
          type="password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          id="confirmPassword"
          label="Confirm New Password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        {notice && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Password reset endpoint (<code>POST /api/v1/auth/reset-password</code>) is not enabled on the API yet. Contact{' '}
              <a href="mailto:support@fullnesslabs.online" className="underline">
                support@fullnesslabs.online
              </a>
              .
            </span>
          </div>
        )}
        <Button type="submit" className="w-full">
          Update Password
        </Button>
      </form>
    </Card>
  );
}
