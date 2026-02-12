import { FiLogOut, FiZap, FiSearch, FiBell } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/common/Badge';
import { GlobalSearch } from '@/components/common/GlobalSearch';

export const TopBar = () => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Global keyboard shortcut for search (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 z-40 shadow-sm">
      <div className="h-full px-5 flex items-center justify-between max-w-[2000px] mx-auto">
        {/* Left Section - Logo & Brand */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-600 via-secondary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 transform hover:scale-105 transition-transform">
                <FiZap className="text-white" size={18} />
              </div>
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white animate-pulse" />
            </div>
            
            {/* Brand Name */}
            <div className="flex flex-col">
              <h1 className="text-lg font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent leading-none">
                RAGify 
              </h1>
              <span className="text-[9px] text-gray-500 font-medium tracking-wider uppercase">
                AI Assistant
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-px h-8 bg-gray-200" />

          {/* Search Bar - OPTION 1: Modal Search (Current) */}
          <button
            onClick={() => setShowSearch(true)}
            className="hidden lg:flex items-center gap-2 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg px-3 py-1.5 min-w-[300px] border border-gray-200 cursor-pointer"
          >
            <FiSearch className="text-gray-400" size={16} />
            <span className="flex-1 text-left text-sm text-gray-400">
              Search documents, policies...
            </span>
            <kbd className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-gray-500 bg-white border border-gray-200 rounded">
              ⌘K
            </kbd>
          </button>

          {/* Search Bar - OPTION 2: Inline Dropdown Search (Alternative) */}
          {/* Uncomment below and comment above to use inline search */}
          {/* <InlineSearch /> */}
        </div>

        {/* Right Section - User & Actions */}
        <div className="flex items-center gap-3">
          {/* Mobile Search Button */}
          <button
            onClick={() => setShowSearch(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-900"
            title="Search"
          >
            <FiSearch size={20} />
          </button>

          {/* Notifications */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-900"
            title="Notifications"
          >
            <FiBell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-gray-200" />

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-gray-900 leading-tight">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 leading-tight">
                {user?.email}
              </p>
            </div>
            
            <div className="relative group">
              <div className="flex items-center gap-2">
                {/* Avatar */}
                <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-full flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white hover:ring-primary-200 transition-all cursor-pointer">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                
                {/* Admin Badge */}
                {user?.role === 'admin' && (
                  <Badge variant="info" size="sm" className="hidden sm:inline-flex">
                    Admin
                  </Badge>
                )}
              </div>

              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                >
                  <FiLogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Search Modal */}
      <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </header>
  );
};
