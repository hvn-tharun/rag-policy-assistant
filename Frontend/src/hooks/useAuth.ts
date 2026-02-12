import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { authService } from '@/services/auth';
import toast from 'react-hot-toast';
import { ROUTES } from '@/utils/constants';

export const useAuth = () => {
  const navigate = useNavigate();
  const { login: setAuth, logout: clearAuth, isAuthenticated, isAdmin, user } = useAuthStore();
  const { setUserId, clearAllData: clearChatData } = useChatStore();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      localStorage.setItem('token', response.access_token);
      setAuth(response.access_token, response.user);
      setUserId(response.user.user_id); // Set user ID in chat store
      toast.success('Login successful!');
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Login failed. Please try again.';
      toast.error(message);
    },
  });

  const signupMutation = useMutation({
    mutationFn: authService.signup,
    onSuccess: (response) => {
      localStorage.setItem('token', response.access_token);
      setAuth(response.access_token, response.user);
      setUserId(response.user.user_id); // Set user ID in chat store
      toast.success('Account created successfully!');
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Signup failed. Please try again.';
      toast.error(message);
    },
  });

  const handleLogout = () => {
    clearAuth();
    clearChatData(); // Clear all chat data on logout
    authService.logout();
    toast.success('Logged out successfully');
    navigate(ROUTES.LOGIN);
  };

  return {
    login: loginMutation.mutate,
    signup: signupMutation.mutate,
    logout: handleLogout,
    isLoading: loginMutation.isPending || signupMutation.isPending,
    isAuthenticated: isAuthenticated(),
    isAdmin: isAdmin(),
    user,
  };
};
