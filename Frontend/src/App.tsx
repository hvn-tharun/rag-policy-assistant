import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Chat } from '@/pages/Chat';
import { Documents } from '@/pages/Documents';
import { Analytics } from '@/pages/Analytics';
import { History } from '@/pages/History';
import { Settings } from '@/pages/Settings';
import { Admin } from '@/pages/Admin';
import { ROUTES } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { authService } from '@/services/auth';
import { Loader } from '@/components/common/Loader';
import { FloatingChatWidget } from '@/components/chat/FloatingChatWidget';

// Component to conditionally render FloatingChatWidget
const FloatingChatWrapper = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();
  
  // Don't show on login page or chat page
  const shouldShowWidget = isAuthenticated() && location.pathname !== ROUTES.LOGIN && location.pathname !== ROUTES.CHAT;
  
  if (!shouldShowWidget) return null;
  
  return <FloatingChatWidget />;
};

function App() {
  const { isAuthenticated, token, logout, login } = useAuthStore();
  const { setUserId, clearAllData } = useChatStore();
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    const validateAuth = async () => {
      // If there's a token in storage, validate it
      if (token) {
        try {
          const user = await authService.validateToken(token);
          login(token, user);
          setUserId(user.user_id); // Set user ID in chat store
        } catch (error) {
          // Token is invalid, clear all state
          logout();
          clearAllData(); // Clear chat data
        }
      }
      setIsValidating(false);
    };

    validateAuth();
  }, []);

  // Show loading screen while validating token
  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader size="lg" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <FloatingChatWrapper />
      <Routes>
        <Route
          path={ROUTES.LOGIN}
          element={
            isAuthenticated() ? <Navigate to={ROUTES.DASHBOARD} replace /> : <Login />
          }
        />
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.CHAT}
          element={
            <ProtectedRoute>
              <AppLayout>
                <Chat />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.DOCUMENTS}
          element={
            <ProtectedRoute>
              <AppLayout>
                <Documents />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ANALYTICS}
          element={
            <ProtectedRoute>
              <AppLayout>
                <Analytics />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.HISTORY}
          element={
            <ProtectedRoute>
              <AppLayout>
                <History />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.SETTINGS}
          element={
            <ProtectedRoute>
              <AppLayout>
                <Settings />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN}
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <Admin />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/" 
          element={
            isAuthenticated() ? 
              <Navigate to={ROUTES.DASHBOARD} replace /> : 
              <Navigate to={ROUTES.LOGIN} replace />
          } 
        />
        <Route 
          path="*" 
          element={
            isAuthenticated() ? 
              <Navigate to={ROUTES.DASHBOARD} replace /> : 
              <Navigate to={ROUTES.LOGIN} replace />
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
