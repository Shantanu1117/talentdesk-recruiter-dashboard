import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useAuth } from '../context/AuthContext';
import { registerSchema } from '../validations/authSchemas';
import { extractApiError } from '../utils/formatters';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: createAccount } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      designation: 'Talent Acquisition Specialist',
      department: 'Talent Acquisition',
      password: ''
    }
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      await createAccount(values);
      toast.success('Recruiter account created.');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create recruiter account"
      subtitle="Set up your TalentDesk profile to evaluate candidates."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {serverError}
          </div>
        )}

        <Input
          label="Full Name"
          required
          placeholder="e.g. Meenakshi Verma"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          type="email"
          label="Work Email"
          required
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Designation"
            placeholder="Recruiter"
            error={errors.designation?.message}
            {...register('designation')}
          />
          <Input
            label="Department"
            placeholder="Talent Acquisition"
            error={errors.department?.message}
            {...register('department')}
          />
        </div>
        <Input
          type="password"
          label="Password"
          required
          helperText="Minimum 8 characters with at least one letter and number."
          placeholder="Create a strong password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};
