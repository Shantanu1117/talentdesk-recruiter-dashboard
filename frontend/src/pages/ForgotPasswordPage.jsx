import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { authService } from '../services/authService';
import { forgotPasswordSchema } from '../validations/authSchemas';
import { extractApiError } from '../utils/formatters';

export const ForgotPasswordPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' }
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const response = await authService.forgotPassword(values.email);
      setResult(response);
    } catch (err) {
      setServerError(extractApiError(err, 'Unable to process reset request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your account email to generate a secure password reset token."
    >
      {result ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div className="text-xs text-emerald-800 leading-relaxed">
                <p className="font-semibold">Reset request received</p>
                <p className="mt-1">{result.message}</p>
              </div>
            </div>
          </div>

          {result.data?.devResetToken && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
              <p className="font-semibold">Development Reset Link</p>
              <p className="mt-1 text-[11px] text-amber-800">
                SMTP delivery is not configured in local development. Use the link below to complete reset:
              </p>
              <Link
                to={`/reset-password?token=${result.data.devResetToken}`}
                className="mt-2 inline-flex font-semibold text-brand-700 hover:underline"
              >
                Open Reset Password Page →
              </Link>
            </div>
          )}

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {serverError}
            </div>
          )}
          <Input
            type="email"
            label="Work Email"
            icon={Mail}
            placeholder="recruiter@talentdesk.demo"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            Send reset link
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
