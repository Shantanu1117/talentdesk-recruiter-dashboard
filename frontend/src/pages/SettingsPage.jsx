import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Bookmark,
  CalendarClock,
  Check,
  CheckSquare,
  Command,
  Database,
  FileText,
  KeyRound,
  Palette,
  ShieldCheck,
  UserCircle2,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../components/common/Button';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Avatar } from '../components/common/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authService } from '../services/authService';
import { dashboardService } from '../services/dashboardService';
import { presetService } from '../services/presetService';
import { changePasswordSchema, profileSchema } from '../validations/authSchemas';
import { extractApiError } from '../utils/formatters';

export const SettingsPage = () => {
  const { user, updateUser } = useAuth();
  const { theme, setTheme, themes, currentTheme } = useTheme();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [workspaceStats, setWorkspaceStats] = useState({
    totalApplicants: '—',
    upcomingInterviews: '—',
    pendingTasks: '—',
    savedPresets: '—'
  });

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const [overview, presets] = await Promise.all([
          dashboardService.getOverview(),
          presetService.list()
        ]);
        if (!active) return;
        setWorkspaceStats({
          totalApplicants: overview.kpis?.totalApplicants ?? 0,
          upcomingInterviews: overview.kpis?.upcomingInterviewsCount ?? 0,
          pendingTasks: overview.productivity?.pendingTasksCount ?? 0,
          savedPresets: presets?.length ?? 0
        });
      } catch {
        return;
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      designation: user?.designation || '',
      department: user?.department || ''
    }
  });

  const passwordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const handleProfileSave = async (values) => {
    setSavingProfile(true);
    try {
      const { user: updated } = await authService.updateProfile(values);
      updateUser(updated);
      toast.success('Profile settings saved.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (values) => {
    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      });
      passwordForm.reset();
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Settings & Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Customize your visual theme, manage account security, and inspect live workspace configuration.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-800 sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-brand-600" />
          Active Theme: {currentTheme.name}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <Card>
            <CardHeader
              title="Recruiter Profile"
              subtitle="Displayed on candidate status transitions, activity logs, scorecards, and private notes"
            />
            <CardBody className="space-y-6">
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <Avatar
                  name={user?.name}
                  size="xl"
                  style={user?.avatarColor ? { backgroundColor: user.avatarColor, color: '#fff' } : undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-semibold text-slate-900">{user?.name}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-800 capitalize">
                      <ShieldCheck className="h-3 w-3" />
                      {user?.role?.replace('_', ' ') || 'Recruiter'}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {user?.department || 'Talent Acquisition'}
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={profileForm.handleSubmit(handleProfileSave)} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    icon={UserCircle2}
                    required
                    error={profileForm.formState.errors.name?.message}
                    {...profileForm.register('name')}
                  />
                  <Input
                    label="Work Email"
                    value={user?.email || ''}
                    disabled
                    helperText="Email address is tied to your login credentials."
                  />
                  <Input
                    label="Designation"
                    error={profileForm.formState.errors.designation?.message}
                    {...profileForm.register('designation')}
                  />
                  <Input
                    label="Department"
                    error={profileForm.formState.errors.department?.message}
                    {...profileForm.register('department')}
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" loading={savingProfile}>
                    Save profile
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Security & Password"
              subtitle="Update your password regularly with a strong mix of letters and numbers"
            />
            <CardBody>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordSave)} className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-3">
                  <Input
                    type="password"
                    label="Current Password"
                    icon={KeyRound}
                    required
                    error={passwordForm.formState.errors.currentPassword?.message}
                    {...passwordForm.register('currentPassword')}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      type="password"
                      label="New Password"
                      required
                      error={passwordForm.formState.errors.newPassword?.message}
                      {...passwordForm.register('newPassword')}
                    />
                    <Input
                      type="password"
                      label="Confirm New Password"
                      required
                      error={passwordForm.formState.errors.confirmPassword?.message}
                      {...passwordForm.register('confirmPassword')}
                    />
                  </div>
                  <div className="pt-1">
                    <Button type="submit" loading={savingPassword}>
                      Update password
                    </Button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2.5 lg:col-span-2">
                  <p className="text-xs font-semibold text-slate-800">Password Requirements</p>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      Minimum 8 characters long
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      Includes at least one letter
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      Includes at least one number
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      Hashed with bcrypt (12 rounds)
                    </li>
                  </ul>
                  <p className="border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                    Sessions are signed with JWT bearer tokens and cleared automatically on sign out or expiration.
                  </p>
                </div>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="System & Environment"
              subtitle="Live configuration overview for this TalentDesk instance"
            />
            <CardBody>
              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500">
                    <Database className="h-3.5 w-3.5 text-brand-600" />
                    Database
                  </dt>
                  <dd className="mt-1.5 font-semibold text-brand-700">MongoDB Connected</dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5 text-[#2C7A8C]" />
                    Scheduling
                  </dt>
                  <dd className="mt-1.5 font-semibold text-slate-900">Internal Only</dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500">
                    <FileText className="h-3.5 w-3.5 text-[#477DA6]" />
                    Resume Engine
                  </dt>
                  <dd className="mt-1.5 font-semibold text-slate-900">Dynamic PDF</dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D69A36]" />
                    Reset Flow
                  </dt>
                  <dd className="mt-1.5 font-semibold text-slate-900">Hashed Token</dd>
                </div>
              </dl>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-5">
          <Card>
            <CardHeader
              title="Theme Studio"
              subtitle="Choose your preferred background atmosphere and accent palette"
              action={<Palette className="h-4 w-4 text-slate-400" />}
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                {themes.map((item) => {
                  const active = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 shadow-xs"
                        style={{ background: item.swatchBg }}
                      >
                        <span
                          className="h-4.5 w-4.5 rounded-full ring-2 ring-white"
                          style={{ backgroundColor: item.swatchAccent }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                            {item.mode}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                      </div>
                      {active && <Check className="h-4.5 w-4.5 shrink-0 text-brand-700" />}
                    </button>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Live Workspace Snapshot"
              subtitle="Current record counts stored inside MongoDB"
            />
            <CardBody>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Candidates</span>
                    <Users className="h-4 w-4 text-brand-600" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {workspaceStats.totalApplicants}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Upcoming Interviews</span>
                    <CalendarClock className="h-4 w-4 text-[#2C7A8C]" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {workspaceStats.upcomingInterviews}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Open Follow-Ups</span>
                    <CheckSquare className="h-4 w-4 text-[#D69A36]" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {workspaceStats.pendingTasks}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Saved Views</span>
                    <Bookmark className="h-4 w-4 text-[#477DA6]" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {workspaceStats.savedPresets}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Keyboard Shortcuts"
              subtitle="Speed up everyday recruiter workflows"
              action={<Command className="h-4 w-4 text-slate-400" />}
            />
            <CardBody className="p-0">
              <ul className="divide-y divide-slate-100 text-xs">
                <li className="flex items-center justify-between px-5 py-3">
                  <span className="text-slate-600">Open global candidate search</span>
                  <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    ⌘K / Ctrl+K
                  </kbd>
                </li>
                <li className="flex items-center justify-between px-5 py-3">
                  <span className="text-slate-600">Close active drawer, modal, or menu</span>
                  <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    Esc
                  </kbd>
                </li>
                <li className="flex items-center justify-between px-5 py-3">
                  <span className="text-slate-600">Navigate interactive controls</span>
                  <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    Tab
                  </kbd>
                </li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
