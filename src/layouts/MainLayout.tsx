import { createContext, useContext, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';

interface LayoutContextValue {
  isMobileSidebarOpen: boolean;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
}

const LayoutContext = createContext<LayoutContextValue>({
  isMobileSidebarOpen: false,
  openMobileSidebar: () => {},
  closeMobileSidebar: () => {},
  toggleMobileSidebar: () => {},
});

export function useLayoutSidebar() {
  return useContext(LayoutContext);
}

export function MainLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <LayoutContext.Provider
      value={{
        isMobileSidebarOpen,
        openMobileSidebar: () => setIsMobileSidebarOpen(true),
        closeMobileSidebar: () => setIsMobileSidebarOpen(false),
        toggleMobileSidebar: () => setIsMobileSidebarOpen((prev) => !prev),
      }}
    >
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <Sidebar />
        <main className="flex flex-1 flex-col overflow-y-auto custom-scrollbar min-w-0">
          <Outlet />
        </main>
      </div>
    </LayoutContext.Provider>
  );
}
