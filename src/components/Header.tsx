import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useLayoutSidebar } from '../layouts/MainLayout';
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
  const { toggleMobileSidebar } = useLayoutSidebar();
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

  const handleNotificationItemClick = (_testSessionId: string) => {
    setShowNotifications(false);
    navigate(`/psychiatrist/queue`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 backdrop-blur-md px-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900/85 print:hidden">
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
        <button
          type="button"
          onClick={toggleMobileSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
          aria-label="Buka menu navigasi"
        >
          <Icon name="menu" />
        </button>

        {breadcrumbs && (
          <nav aria-label="Breadcrumb" className="hidden sm:flex min-w-0">
            <ol className="flex items-center space-x-1.5 text-sm text-slate-500 dark:text-slate-400 truncate">
              {breadcrumbs.map((crumb, index) => (
                <li key={index} className="flex items-center space-x-1.5 min-w-0">
                  {index > 0 && (
                    <Icon name="chevron_right" className="text-[16px] text-slate-400 flex-shrink-0" />
                  )}
                  {crumb.href ? (
                    <a
                      href={crumb.href}
                      className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors truncate"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span
                      className={`${
                        index === breadcrumbs.length - 1
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : ''
                      } truncate`}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {title && (
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {title}
          </h2>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
        {children}
        <div className="relative">
          <button
            type="button"
            onClick={handleNotificationClick}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            aria-label="Notifikasi"
          >
            <Icon name="notifications" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-800 z-20 max-h-96 overflow-y-auto">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notifikasi</h3>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                      {unreadCount} baru
                    </span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Tidak ada notifikasi baru
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.map((notif) => (
                      <button
                        type="button"
                        key={notif.id}
                        onClick={() => handleNotificationItemClick(notif.test_session_id)}
                        className="w-full p-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                      >
                        <div className="flex items-start gap-2.5">
                          <Icon name="check_circle" className="text-emerald-500 mt-0.5 text-[18px]" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              Tes Selesai
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                              {notif.participant_name} telah menyelesaikan tes
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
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
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Keluar"
          >
            <Icon name="logout" className="text-[18px]" />
            <span className="hidden sm:inline">{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
          </button>
        )}
      </div>
    </header>
  );
}
