import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { authService } from '../services/authService';
import { resetPasswordSchema } from '../validations/authSchemas';
import { extractApiError } from '../utils/formatters';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [completed, setCompleted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' }
  });

  const onSubmit = async (values) => {
    if (!token) {
      setServerError('Reset token is missing. Please request a new reset link.');
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      await authService.resetPassword({ token, password: values.password });
      setCompleted(true);
      toast.success('Password updated successfully.');
      setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setServerError(extractApiError(err, 'Reset link is invalid or expired.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Choose a strong new password for your TalentDesk account."
    >
      {completed ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-xs text-emerald-800 leading-relaxed">
              Your password has been reset. Redirecting you to sign in...
            </p>
          </div>
          <Link to="/login" className="text-xs font-semibold text-brand-700 hover:underline">
            Go to sign in now →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!token && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              No reset token found in the URL. Request a fresh link from Forgot Password.
            </div>
          )}
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {serverError}
            </div>
          )}
          <Input
            type="password"
            label="New Password"
            required
            helperText="Minimum 8 characters with at least one letter and number."
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            type="password"
            label="Confirm New Password"
            required
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" className="w-full" size="lg" loading={submitting} disabled={!token}>
            Update password
          </Button>
          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};
