import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { cn } from '../../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/applicants', label: 'Applicants', icon: Users },
  { to: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();

  const renderContent = (isMobile = false) => {
    const compact = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col border-r border-slate-200 bg-white">
        <div
          className={cn(
            'flex h-16 items-center border-b border-slate-100',
            compact ? 'justify-center px-2' : 'justify-between px-5'
          )}
        >
          <NavLink to="/" className="flex items-center gap-3 min-w-0" onClick={onCloseMobile}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-graphite-900 text-emerald-300 shadow-xs">
              <BriefcaseBusiness className="h-4.5 w-4.5" />
            </div>
            {!compact && (
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-bold tracking-tight text-slate-900 leading-none">
                  TalentDesk
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-slate-500 leading-none">
                  Recruiter Workspace
                </p>
              </div>
            )}
          </NavLink>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1 scrollbar-thin" aria-label="Primary navigation">
          {!compact && (
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={compact ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center rounded-xl text-[14px] font-medium transition-all duration-150',
                    compact ? 'justify-center p-2.5' : 'gap-3 px-3.5 py-2.5',
                    isActive
                      ? 'bg-brand-50 text-brand-800 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !compact && (
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-600" />
                    )}
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0',
                        isActive ? 'text-brand-600' : 'text-slate-400'
                      )}
                    />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3 space-y-2.5">
          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800',
                compact ? 'justify-center' : 'justify-between'
              )}
            >
              {!compact && <span>Collapse sidebar</span>}
              {compact ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}

          <div
            className={cn(
              'flex items-center rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5',
              compact ? 'justify-center' : 'gap-2.5'
            )}
          >
            <Avatar
              name={user?.name}
              size="sm"
              style={user?.avatarColor ? { backgroundColor: user.avatarColor, color: '#fff' } : undefined}
            />
            {!compact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">{user?.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user?.designation || 'Recruiter'}</p>
              </div>
            )}
            {!compact && (
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {compact && (
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="flex w-full items-center justify-center rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 ease-out h-screen sticky top-0 z-30',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-graphite-950/50 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-64 max-w-[80vw] shadow-xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
