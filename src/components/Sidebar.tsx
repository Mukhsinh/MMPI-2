import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';
import { useState } from 'react';

export function Sidebar() {
    const { user } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const navItems = [
        { name: 'Dashboard', icon: 'dashboard', path: '/dashboard', roles: ['admin', 'psikiater', 'operator'] },
        { name: 'Batches', icon: 'folder', path: '/batches', roles: ['admin', 'operator'] },
        { name: 'Pasien', icon: 'group', path: '/patients', roles: ['admin', 'psikiater'] },
        { name: 'Assessments', icon: 'clinical_notes', path: '/assessments', roles: ['admin', 'psikiater', 'operator'] },
        { name: 'Antrean Interpretasi', icon: 'assignment', path: '/psychiatrist/queue', roles: ['psikiater'] },
        { name: 'Jadwal Wawancara', icon: 'videocam', path: '/interview/schedule', roles: ['psikiater'] },
        { name: 'Laporan', icon: 'description', path: '/reports', roles: ['admin', 'psikiater'] },
        { name: 'Tools', icon: 'build', path: '/tools/ljk-generator', roles: ['admin', 'operator'] },
    ];

    const assessmentItems = [
        { name: 'Tes Online', icon: 'psychology', path: '/assessments/online-test', roles: ['admin', 'operator'] },
        { name: 'Prosesor OMR', icon: 'scanner', path: '/assessments/omr-processor', roles: ['admin', 'operator'] },
        { name: 'Hasil Klinis', icon: 'clinical_notes', path: '/assessments/clinical-results', roles: ['admin', 'psikiater', 'operator'] },
    ];

    const settingsItems = [
        { name: 'Tabel Norma', icon: 'tune', path: '/settings/norms', roles: ['admin'] },
        { name: 'Manajemen User', icon: 'manage_accounts', path: '/settings/users', roles: ['admin'] },
        { name: 'Log Audit', icon: 'history_edu', path: '/settings/audit-logs', roles: ['admin'] },
        { name: 'Pengaturan Aplikasi', icon: 'settings', path: '/settings/app', roles: ['admin'] },
        { name: 'Manajemen Pertanyaan', icon: 'quiz', path: '/admin/questions', roles: ['admin'] },
        { name: 'Import/Export Pertanyaan', icon: 'upload_file', path: '/admin/questions/bulk', roles: ['admin'] },
    ];

    const helpItems = [
        { name: 'Pusat Bantuan', icon: 'help', path: '/help', roles: ['admin', 'psikiater', 'operator'] },
    ];



    // Filter menu items based on user role
    const visibleNavItems = navItems.filter(item => 
        !item.roles || item.roles.includes(user?.role || '')
    );

    const visibleAssessmentItems = assessmentItems.filter(item => 
        !item.roles || item.roles.includes(user?.role || '')
    );
    
    const visibleSettingsItems = settingsItems.filter(item => 
        !item.roles || item.roles.includes(user?.role || '')
    );

    const visibleHelpItems = helpItems.filter(item => 
        !item.roles || item.roles.includes(user?.role || '')
    );

    const SidebarContent = () => (
        <>
            <div className="flex h-14 sm:h-16 items-center border-b border-slate-200 px-4 sm:px-6 dark:border-slate-800">
                <div className="flex flex-col">
                    <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">MMPI-2 System</h1>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Psychometric Admin</span>
                </div>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
                <div className="space-y-1">
                    {visibleNavItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={({ isActive }) =>
                                clsx(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon name={item.icon} fill={isActive} />
                                    {item.name}
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                {visibleAssessmentItems.length > 0 && (
                    <div className="mt-8">
                        <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Assessments
                        </h3>
                        <div className="space-y-1">
                            {visibleAssessmentItems.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                        clsx(
                                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                        )
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon name={item.icon} fill={isActive} />
                                            {item.name}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
                
                {visibleSettingsItems.length > 0 && (
                    <div className="mt-8">
                        <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Pengaturan
                        </h3>
                        <div className="space-y-1">
                            {visibleSettingsItems.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                        clsx(
                                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                        )
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon name={item.icon} fill={isActive} />
                                            {item.name}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
                
                {visibleHelpItems.length > 0 && (
                    <div className="mt-8">
                        <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Bantuan
                        </h3>
                        <div className="space-y-1">
                            {visibleHelpItems.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                        clsx(
                                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                        )
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon name={item.icon} fill={isActive} />
                                            {item.name}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
                

            </nav>
            <div className="border-t border-slate-200 p-3 sm:p-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                        <Icon name="person" className="text-sm" />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {user?.full_name || 'User'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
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
            <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
                <SidebarContent />
            </aside>

            {/* Mobile Menu Button - Handled by Header */}
            
            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Sidebar */}
            <aside 
                className={clsx(
                    "fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:hidden transition-transform duration-300",
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
                    <div className="flex flex-col">
                        <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">MMPI-2 System</h1>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Psychometric Admin</span>
                    </div>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                        <Icon name="close" />
                    </button>
                </div>
                <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide">
                    <div className="space-y-1">
                        {visibleNavItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={({ isActive }) =>
                                    clsx(
                                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                        isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                    )
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon name={item.icon} fill={isActive} />
                                        {item.name}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>
                    
                    {visibleAssessmentItems.length > 0 && (
                        <div className="mt-8">
                            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Assessments
                            </h3>
                            <div className="space-y-1">
                                {visibleAssessmentItems.map((item) => (
                                    <NavLink
                                        key={item.name}
                                        to={item.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={({ isActive }) =>
                                            clsx(
                                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                                isActive
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                            )
                                        }
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon name={item.icon} fill={isActive} />
                                                {item.name}
                                            </>
                                        )}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    )}

                    {visibleSettingsItems.length > 0 && (
                        <div className="mt-8">
                            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Pengaturan
                            </h3>
                            <div className="space-y-1">
                                {visibleSettingsItems.map((item) => (
                                    <NavLink
                                        key={item.name}
                                        to={item.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={({ isActive }) =>
                                            clsx(
                                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors tap-target",
                                                isActive
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                            )
                                        }
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon name={item.icon} fill={isActive} />
                                                {item.name}
                                            </>
                                        )}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    )}
                </nav>
                <div className="border-t border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                            <Icon name="person" className="text-sm" />
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {user?.full_name || 'User'}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                                {user?.role || 'Guest'}
                            </span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}

// Export function to toggle mobile menu from Header
export function useSidebarToggle() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    return { isMobileMenuOpen, setIsMobileMenuOpen };
}
