import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
    breadcrumbs?: { label: string; href?: string }[];
    title?: string;
    children?: React.ReactNode;
}

export function Header({ breadcrumbs, title, children }: HeaderProps) {
    const { signOut, user } = useAuth();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const { notifications, unreadCount, markAsRead } = useNotifications();
    const navigate = useNavigate();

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

    const handleNotificationClick = () => {
        setShowNotifications(!showNotifications);
        if (!showNotifications && unreadCount > 0) {
            markAsRead();
        }
    };

    const handleNotificationItemClick = (testSessionId: string) => {
        setShowNotifications(false);
        navigate(`/psychiatrist/queue`);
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
                <div className="relative">
                    <button 
                        onClick={handleNotificationClick}
                        className="relative rounded-full p-1.5 sm:p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <Icon name="notifications" />
                        {unreadCount > 0 && (
                            <span className="absolute right-1 sm:right-2 top-1 sm:top-2 flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                        )}
                    </button>
                    
                    {showNotifications && (
                        <>
                            <div 
                                className="fixed inset-0 z-10" 
                                onClick={() => setShowNotifications(false)}
                            />
                            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-20 max-h-96 overflow-y-auto">
                                <div className="p-3 border-b border-slate-200 dark:border-slate-700">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">Notifikasi</h3>
                                </div>
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                                        Tidak ada notifikasi baru
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                                        {notifications.map((notif) => (
                                            <button
                                                key={notif.id}
                                                onClick={() => handleNotificationItemClick(notif.test_session_id)}
                                                className="w-full p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                            >
                                                <div className="flex items-start gap-2">
                                                    <Icon name="check_circle" className="text-green-500 mt-0.5" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                                                            Tes Selesai
                                                        </p>
                                                        <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                                                            {notif.participant_name} telah menyelesaikan tes
                                                        </p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                            {new Date(notif.created_at).toLocaleString('id-ID')}
                                                        </p>
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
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
