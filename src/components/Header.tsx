import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

interface HeaderProps {
    breadcrumbs?: { label: string; href?: string }[];
    title?: string;
    children?: React.ReactNode;
}

export function Header({ breadcrumbs, title, children }: HeaderProps) {
    const { signOut, user } = useAuth();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        
        try {
            setIsLoggingOut(true);
            await signOut();
        } catch (error) {
            console.error('Error saat logout:', error);
            alert('Gagal logout. Silakan coba lagi.');
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
                <button className="text-slate-500 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:text-slate-200">
                    <Icon name="menu" />
                </button>
                {breadcrumbs && (
                    <nav aria-label="Breadcrumb" className="hidden sm:flex min-w-0">
                        <ol className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400 truncate">
                            {breadcrumbs.map((crumb, index) => (
                                <li key={index} className="flex items-center space-x-2 min-w-0">
                                    {index > 0 && (
                                        <Icon name="chevron_right" className="text-base text-slate-400 flex-shrink-0" />
                                    )}
                                    {crumb.href ? (
                                        <a href={crumb.href} className="hover:text-primary hover:underline truncate">
                                            {crumb.label}
                                        </a>
                                    ) : (
                                        <span className={`${index === breadcrumbs.length - 1 ? "font-medium text-slate-900 dark:text-white" : ""} truncate`}>
                                            {crumb.label}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}
                {title && <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">{title}</h2>}
            </div>
            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
                {children}
                <button className="relative rounded-full p-1.5 sm:p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                    <Icon name="notifications" />
                    <span className="absolute right-1 sm:right-2 top-1 sm:top-2 h-2 w-2 rounded-full bg-red-500"></span>
                </button>
                <button className="hidden sm:block rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                    <Icon name="help" />
                </button>
                {user && (
                    <button 
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Keluar"
                    >
                        <Icon name="logout" />
                        <span className="hidden sm:inline">{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
                    </button>
                )}
            </div>
        </header>
    );
}
