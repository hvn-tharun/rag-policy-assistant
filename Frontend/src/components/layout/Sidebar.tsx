import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiMessageSquare,
  FiFileText,
  FiBarChart2,
  FiClock,
  FiSettings,
  FiShield,
} from 'react-icons/fi';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { ROUTES } from '@/utils/constants';

const navItems = [
  { path: ROUTES.DASHBOARD, icon: FiHome, label: 'Dashboard' },
  { path: ROUTES.CHAT, icon: FiMessageSquare, label: 'Chat' },
  { path: ROUTES.DOCUMENTS, icon: FiFileText, label: 'Documents' },
  { path: ROUTES.ANALYTICS, icon: FiBarChart2, label: 'Analytics' },
  { path: ROUTES.HISTORY, icon: FiClock, label: 'History' },
  { path: ROUTES.SETTINGS, icon: FiSettings, label: 'Settings' },
];

const adminNavItems = [
  { path: ROUTES.ADMIN, icon: FiShield, label: 'Admin Panel' },
];

export const Sidebar = () => {
  const { isAdmin } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <>
      {/* Compact sidebar with gradient background */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 200 : 60 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        onMouseEnter={() => !sidebarOpen && toggleSidebar()}
        onMouseLeave={() => sidebarOpen && toggleSidebar()}
        className="fixed left-0 top-16 h-[calc(100vh-4rem)] bg-gradient-to-b from-gray-50 via-gray-50 to-gray-100 overflow-hidden z-30"
      >
        <div className="flex flex-col h-full">
          {/* Navigation items */}
          <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-white/70 hover:shadow-sm'
                  }`
                }
                title={!sidebarOpen ? item.label : undefined}
              >
                <item.icon size={18} className="flex-shrink-0" />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm font-medium whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            ))}

            {isAdmin() && (
              <>
                <div className="my-3 border-t border-gray-300/50" />
                {adminNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative ${
                        isActive
                          ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-white/70 hover:shadow-sm'
                      }`
                    }
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <item.icon size={18} className="flex-shrink-0" />
                    <AnimatePresence>
                      {sidebarOpen && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-sm font-medium whitespace-nowrap overflow-hidden"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </NavLink>
                ))}
              </>
            )}
          </nav>
        </div>
      </motion.aside>
    </>
  );
};
