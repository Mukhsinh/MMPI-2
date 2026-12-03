import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';
import { useAuth } from '../hooks/useAuth';
import { useLayoutSidebar } from '../layouts/MainLayout';
import clsx from 'clsx';
import { useState } from 'react';

interface NavItem {
  name: string;
  icon: string;
  path: string;
  roles: string[];
}

export function Sidebar() {
  const { user } = useAuth();
  const { isMobileSidebarOpen, closeMobileSidebar } = useLayoutSidebar();

  const navItems: NavItem[] = [
    { name: 'Dashboard', icon: 'dashboard', path: '/dashboard', roles: ['admin', 'psikiater', 'operator'] },
    { name: 'Batches', icon: 'folder', path: '/batches', roles: ['admin', 'operator'] },
    { name: 'Pasien', icon: 'group', path: '/patients', roles: ['admin', 'psikiater'] },
    { name: 'Assessments', icon: 'clinical_notes', path: '/assessments', roles: ['admin', 'psikiater', 'operator'] },
    { name: 'Antrean Interpretasi', icon: 'assignment', path: '/psychiatrist/queue', roles: ['psikiater'] },
    { name: 'Jadwal Wawancara', icon: 'videocam', path: '/interview/schedule', roles: ['psikiater'] },
    { name: 'Laporan', icon: 'description', path: '/reports', roles: ['admin', 'psikiater'] },
    { name: 'Tools LJK', icon: 'build', path: '/tools/ljk-generator', roles: ['admin', 'operator'] },
  ];

  const assessmentItems: NavItem[] = [
    { name: 'Tes Online', icon: 'psychology', path: '/assessments/online-test', roles: ['admin', 'operator'] },
    { name: 'Prosesor OMR', icon: 'scanner', path: '/assessments/omr-processor', roles: ['admin', 'operator'] },
    { name: 'Hasil Klinis', icon: 'analytics', path: '/assessments/clinical-results', roles: ['admin', 'psikiater', 'operator'] },
  ];

  const settingsItems: NavItem[] = [
    { name: 'Tabel Norma', icon: 'tune', path: '/settings/norms', roles: ['admin'] },
    { name: 'Manajemen User', icon: 'manage_accounts', path: '/settings/users', roles: ['admin'] },
    { name: 'Log Audit', icon: 'history_edu', path: '/settings/audit-logs', roles: ['admin'] },
    { name: 'Pengaturan Aplikasi', icon: 'settings', path: '/settings/app', roles: ['admin'] },
    { name: 'Manajemen Pertanyaan', icon: 'quiz', path: '/admin/questions', roles: ['admin'] },
    { name: 'Import/Export Soal', icon: 'upload_file', path: '/admin/questions/bulk', roles: ['admin'] },
  ];

  const helpItems: NavItem[] = [
    { name: 'Pusat Bantuan', icon: 'help', path: '/help', roles: ['admin', 'psikiater', 'operator'] },
  ];

  const userRole = user?.role || '';
  const visibleNavItems = navItems.filter((item) => !item.roles || item.roles.includes(userRole));
  const visibleAssessmentItems = assessmentItems.filter((item) => !item.roles || item.roles.includes(userRole));
  const visibleSettingsItems = settingsItems.filter((item) => !item.roles || item.roles.includes(userRole));
  const visibleHelpItems = helpItems.filter((item) => !item.roles || item.roles.includes(userRole));

  const userInitials = (user?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const renderNavSection = (title: string | null, items: NavItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className={title ? 'mt-6' : ''}>
        {title && (
          <h3 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/90">
            {title}
          </h3>
        )}
        <div className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobileSidebar}
              className={({ isActive }) =>
                clsx(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 tap-target',
                  isActive
                    ? 'bg-teal-500/15 text-teal-300 ring-1 ring-inset ring-teal-500/30 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    fill={isActive}
                    className={clsx(
                      'text-[20px] transition-colors',
                      isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                    )}
                  />
                  <span className="truncate">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    );
  };

  const SidebarBody = ({ showClose = false }: { showClose?: boolean }) => (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/90 px-4 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-900/40">
            <Icon name="psychology" className="text-[22px]" />
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-white truncate">
              MMPI-2 Clinical
            </h1>
            <span className="text-[11px] font-medium text-slate-400 truncate">
              Psychometric Suite
            </span>
          </div>
        </div>
        {showClose && (
          <button
            type="button"
            onClick={closeMobileSidebar}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label="Tutup menu"
          >
            <Icon name="close" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
        {renderNavSection(null, visibleNavItems)}
        {renderNavSection('Asesmen', visibleAssessmentItems)}
        {renderNavSection('Administrasi', visibleSettingsItems)}
        {renderNavSection('Dukungan', visibleHelpItems)}
      </nav>

      <div className="border-t border-slate-800/90 p-3.5 bg-slate-900/60">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 px-3 py-2.5 ring-1 ring-inset ring-slate-700/60">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600/20 text-xs font-bold text-teal-300 ring-1 ring-inset ring-teal-500/30">
            {userInitials}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-semibold text-white truncate">
              {user?.full_name || 'Pengguna'}
            </span>
            <span className="text-[11px] font-medium text-teal-400/90 capitalize truncate">
              {user?.role || 'Guest'}
            </span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 lg:flex print:hidden">
        <SidebarBody />
      </aside>

      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden print:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 shadow-2xl lg:hidden transition-transform duration-200 ease-out print:hidden',
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarBody showClose />
      </aside>
    </>
  );
}

export function useSidebarToggle() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return { isMobileMenuOpen, setIsMobileMenuOpen };
}
