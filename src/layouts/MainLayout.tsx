import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';

export function MainLayout() {
    return (
        <div className="flex h-screen w-full overflow-hidden bg-background-light dark:bg-background-dark text-slate-900 dark:text-white">
            <Sidebar />
            <main className="flex flex-1 flex-col overflow-y-auto">
                {/* Header can be added here or per-page */}
                <Outlet />
            </main>
        </div>
    );
}
