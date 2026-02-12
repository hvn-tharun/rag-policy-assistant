import { FiX, FiMessageSquare, FiTrash2, FiClock } from 'react-icons/fi';
import { useChatStore } from '@/store/chatStore';
import { formatRelativeTime } from '@/utils/formatters';
import { EmptyState } from '@/components/common/EmptyState';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

interface ChatHistoryProps {
  onClose: () => void;
}

export const ChatHistory = ({ onClose }: ChatHistoryProps) => {
  const { getUserSessions, currentSessionId, setCurrentSession, deleteSession } = useChatStore();
  
  // Get only current user's sessions
  const sessions = getUserSessions();

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const result = await Swal.fire({
      title: 'Delete Chat?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      deleteSession(sessionId);
      toast.success('Chat deleted successfully');
    }
  };

  return (
    <div className="h-full bg-white rounded-2xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiClock size={20} />
            <h3 className="font-semibold">Chat History</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>
        <p className="text-xs text-white/80 mt-1">
          {sessions.length} conversation{sessions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Sessions list */}
      <div className="flex-1 overflow-y-auto p-3">
        {sessions.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <EmptyState
              icon={<FiMessageSquare size={32} />}
              title="No chats yet"
              description="Start a new conversation"
            />
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`group relative p-4 rounded-xl cursor-pointer transition-all ${
                  session.id === currentSessionId
                    ? 'bg-gradient-to-r from-primary-50 to-secondary-50 border-2 border-primary-300 shadow-md'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent hover:border-gray-200'
                }`}
                onClick={() => {
                  setCurrentSession(session.id);
                  onClose();
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${
                      session.id === currentSessionId ? 'text-primary-700' : 'text-gray-900'
                    }`}>
                      {session.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatRelativeTime(session.updated_at)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        session.id === currentSessionId
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {session.messages.length} msg{session.messages.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-error hover:bg-error/10 rounded-lg transition-all"
                    title="Delete chat"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
