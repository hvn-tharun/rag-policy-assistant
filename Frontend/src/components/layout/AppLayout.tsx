import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { useUIStore } from '@/store/uiStore';
import { ROUTES } from '@/utils/constants';

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { sidebarOpen } = useUIStore();
  const location = useLocation();
  const isChatPage = location.pathname === ROUTES.CHAT;

  // Chat page uses fixed positioning and doesn't need the container
  if (isChatPage) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopBar />
        <Sidebar />
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Sidebar />
      <main
        className={`pt-16 transition-all duration-300 ${
          sidebarOpen ? 'ml-[200px]' : 'ml-[60px]'
        }`}
      >
        <div className="container mx-auto px-4 py-6 max-w-7xl">{children}</div>
      </main>
    </div>
  );
};
