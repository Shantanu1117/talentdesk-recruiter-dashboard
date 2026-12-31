import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, Search, Settings } from 'lucide-react';
import { GlobalSearchModal } from './GlobalSearchModal';
import { NotificationPopover } from './NotificationPopover';
import { ThemeSwitcherPopover } from './ThemeSwitcherPopover';
import { Avatar } from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut';

export const TopBar = ({ onOpenMobileMenu, pageTitle = 'Overview' }) => {
  const { user, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useKeyboardShortcut('k', () => setSearchOpen(true), { metaOrCtrl: true });

  useEffect(() => {
    if (!profileOpen) return undefined;
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [profileOpen]);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
          <span className="truncate font-display text-[15px] font-semibold text-slate-900">
            {pageTitle}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white sm:w-64 lg:w-72"
            aria-label="Global search"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="hidden flex-1 truncate text-left sm:inline">Search candidates, companies...</span>
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline">
              ⌘K
            </kbd>
          </button>
          <ThemeSwitcherPopover />
          <NotificationPopover />

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-label="Recruiter account menu"
              className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white pl-1.5 pr-2.5 transition-colors hover:bg-slate-50"
            >
              <Avatar
                name={user?.name}
                size="xs"
                style={user?.avatarColor ? { backgroundColor: user.avatarColor, color: '#fff' } : undefined}
              />
              <span className="hidden text-xs font-medium text-slate-700 xl:inline max-w-[110px] truncate">
                {user?.name?.split(' ')[0]}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-dropdown z-50">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="truncate text-xs font-semibold text-slate-900">{user?.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                </div>
                <div className="pt-1 space-y-0.5">
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    Settings & Themes
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
