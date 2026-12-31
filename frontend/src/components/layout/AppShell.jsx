import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const resolvePageTitle = (pathname) => {
  if (pathname === '/') return 'Overview';
  if (pathname.startsWith('/applicants/')) return 'Candidate Profile';
  if (pathname.startsWith('/applicants')) return 'Applicants';
  if (pathname.startsWith('/pipeline')) return 'Recruitment Pipeline';
  if (pathname.startsWith('/interviews')) return 'Interviews';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'TalentDesk';
};

export const AppShell = () => {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage('talentdesk_sidebar_collapsed', false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="td-workspace-bg flex min-h-screen w-full overflow-x-clip">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          pageTitle={resolvePageTitle(location.pathname)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          <div className="mx-auto w-full max-w-[1840px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
