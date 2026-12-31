import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useAuth } from '../context/AuthContext';
import { loginSchema } from '../validations/authSchemas';
import { extractApiError } from '../utils/formatters';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const redirectTo = location.state?.from?.pathname || '/';

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = () => {
    setValue('email', 'recruiter@talentdesk.demo', { shouldValidate: true });
    setValue('password', 'TalentDesk@2026', { shouldValidate: true });
    setServerError('');
  };

  return (
    <AuthLayout
      title="Sign in to TalentDesk"
      subtitle="Enter your recruiter credentials to access your hiring workspace."
    >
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
          autoComplete="email"
          placeholder="recruiter@talentdesk.demo"
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-medium text-slate-700">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-brand-700 hover:text-brand-800">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              className={`h-9 w-full rounded-lg border bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.password
                  ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                  : 'border-slate-200 hover:border-slate-300 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
              }`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-lg border border-brand-100 bg-brand-50/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-800">
              Demo Recruiter Account
            </p>
            <p className="mt-1 truncate text-xs text-slate-700 font-mono">recruiter@talentdesk.demo</p>
            <p className="truncate text-xs text-slate-600 font-mono">TalentDesk@2026</p>
          </div>
          <Button type="button" variant="outline" size="xs" onClick={fillDemoAccount}>
            Use demo
          </Button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-500">
        Need a recruiter account?{' '}
        <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-800">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};
