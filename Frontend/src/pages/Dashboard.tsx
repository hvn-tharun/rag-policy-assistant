import { FiFileText, FiMessageSquare, FiClock, FiTrendingUp } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { StatsCard } from '@/components/analytics/StatsCard';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Loader } from '@/components/common/Loader';
import { useAnalytics, useHealth } from '@/hooks/useAnalytics';
import { useQueryHistory } from '@/hooks/useQuery';
import { formatNumber, formatDuration, formatRelativeTime } from '@/utils/formatters';
import { ROUTES } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import toast from 'react-hot-toast';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { createSession } = useChatStore();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const { data: health } = useHealth();
  const { data: history } = useQueryHistory(5, 0);

  const handleNewChat = () => {
    if (user?.user_id) {
      createSession(user.user_id);
      toast.success('New chat started');
      navigate(ROUTES.CHAT);
    }
  };

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24" />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-white/90 text-lg">
            Here's what's happening with your RAG system today.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Documents"
          value={formatNumber(analytics?.total_documents || 0)}
          icon={<FiFileText size={24} />}
          color="primary"
        />
        <StatsCard
          title="Total Queries"
          value={formatNumber(analytics?.total_queries || 0)}
          icon={<FiMessageSquare size={24} />}
          color="secondary"
        />
        <StatsCard
          title="Avg Response Time"
          value={formatDuration(analytics?.avg_response_time || 0)}
          icon={<FiClock size={24} />}
          color="success"
        />
        <StatsCard
          title="Success Rate"
          value={`${Math.round((analytics?.success_rate || 0) * 100)}%`}
          icon={<FiTrendingUp size={24} />}
          color="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Button
              variant="primary"
              fullWidth
              icon={<FiMessageSquare />}
              onClick={handleNewChat}
            >
              Start New Chat
            </Button>
            <Button
              variant="outline"
              fullWidth
              icon={<FiFileText />}
              onClick={() => navigate(ROUTES.DOCUMENTS)}
            >
              Browse Documents
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Queries</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(ROUTES.HISTORY)}
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {history?.history.slice(0, 5).map((item) => (
              <div
                key={item.query_id}
                className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => navigate(ROUTES.HISTORY)}
              >
                <p className="text-sm font-medium text-gray-900 truncate">
                  {item.question}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatRelativeTime(item.timestamp)}
                </p>
              </div>
            ))}
            {(!history || history.history.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">
                No recent queries
              </p>
            )}
          </div>
        </Card>
      </div>

      {health && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg font-semibold text-success">{health.status}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Version</p>
              <p className="text-lg font-semibold text-gray-900">{health.version}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Documents Indexed</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatNumber(health.documents_indexed)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Uptime</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDuration(health.uptime_seconds)}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
