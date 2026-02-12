import { useState, useRef, useEffect } from 'react';
import { MessageList } from '@/components/chat/MessageList';
import { ChatInput } from '@/components/chat/ChatInput';
import { ChatHistory } from '@/components/chat/ChatHistory';
import { useChatStore } from '@/store/chatStore';
import { useUIStore } from '@/store/uiStore';
import { useQueryMutation } from '@/hooks/useQuery';
import { Message } from '@/types/chat';
import { FiPlus, FiTrash2, FiMenu, FiHelpCircle, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

export const Chat = () => {
  const [showHistory, setShowHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { sidebarOpen } = useUIStore();
  const { 
    currentSessionId, 
    getCurrentSession, 
    createSession, 
    addMessage, 
    clearCurrentSession,
    userId 
  } = useChatStore();
  const queryMutation = useQueryMutation();

  const currentSession = getCurrentSession();

  useEffect(() => {
    if (userId && !currentSessionId) {
      createSession(userId);
    }
  }, [currentSessionId, createSession, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages]);

  const handleSendMessage = async (question: string) => {
    if (!currentSessionId) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'user',
      content: question,
      timestamp: new Date(),
    };

    addMessage(currentSessionId, userMessage);

    try {
      const response = await queryMutation.mutateAsync({
        question,
        include_sources: true,
        session_id: currentSessionId,
      });

      const assistantMessage: Message = {
        id: response.query_id,
        type: 'assistant',
        content: response.answer,
        timestamp: new Date(response.timestamp),
        sources: response.sources,
        confidence: response.confidence,
        processing_time: response.processing_time,
        query_id: response.query_id,
      };

      addMessage(currentSessionId, assistantMessage);
    } catch (error) {
      toast.error('Failed to get response. Please try again.');
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const showHelp = async () => {
    await Swal.fire({
      title: '💬 How to Use Policy Assistant',
      html: `
        <div class="text-left space-y-4">
          <div>
            <h3 class="font-semibold text-lg mb-2">What can I ask?</h3>
            <ul class="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Company HR policies and procedures</li>
              <li>Leave and attendance policies</li>
              <li>Dress code and work guidelines</li>
              <li>Security and compliance policies</li>
              <li>Travel and expense policies</li>
            </ul>
          </div>
          <div>
            <h3 class="font-semibold text-lg mb-2">Example Questions:</h3>
            <ul class="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>"What is the dress code policy?"</li>
              <li>"How many leave days am I entitled to?"</li>
              <li>"What is the hybrid work policy?"</li>
              <li>"Tell me about the background verification process"</li>
            </ul>
          </div>
          <div class="bg-blue-50 p-3 rounded-lg">
            <p class="text-sm text-blue-800">
              💡 <strong>Tip:</strong> Ask follow-up questions for more details!
            </p>
          </div>
        </div>
      `,
      icon: 'info',
      confirmButtonColor: '#6366f1',
      confirmButtonText: 'Got it!',
      width: '600px'
    });
  };

  const handleNewChat = () => {
    if (userId) {
      createSession(userId);
      toast.success('New chat started');
    }
  };

  const handleClearChat = async () => {
    const result = await Swal.fire({
      title: 'Clear Chat?',
      text: 'This will delete all messages in the current conversation.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, clear it!',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      clearCurrentSession();
      toast.success('Chat cleared successfully');
    }
  };

  return (
    <div 
      className={`fixed inset-0 pt-14 bg-gray-50 transition-all duration-300 ${
        sidebarOpen ? 'ml-[200px]' : 'ml-[60px]'
      }`}
    >
      <div className="h-full flex gap-4 p-4">
        {/* Sidebar - Chat History */}
        <div
          className={`transition-all duration-300 ${
            showHistory ? 'w-80' : 'w-0'
          } flex-shrink-0 overflow-hidden`}
        >
          <ChatHistory onClose={() => setShowHistory(false)} />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-5 py-3 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {!showHistory && (
                  <button
                    onClick={() => setShowHistory(true)}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    title="Show History"
                  >
                    <FiMenu size={18} />
                  </button>
                )}
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <FiMessageCircle size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {currentSession?.title || 'New Conversation'}
                  </h2>
                  <p className="text-xs text-white/80">
                    {currentSession?.messages.length || 0} messages • Ask anything about company policies
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={showHelp}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                  title="Help"
                >
                  <FiHelpCircle size={18} />
                </button>
                <button
                  onClick={handleNewChat}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                  title="New Chat"
                >
                  <FiPlus size={18} />
                </button>
                {currentSession && currentSession.messages.length > 0 && (
                  <button
                    onClick={handleClearChat}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    title="Clear Chat"
                  >
                    <FiTrash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
            <div className="max-w-4xl mx-auto">
              <MessageList 
                messages={currentSession?.messages || []} 
                onSuggestedPrompt={handleSuggestedPrompt}
                isLoading={queryMutation.isPending}
              />
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 bg-white p-6">
            <div className="max-w-4xl mx-auto">
              <ChatInput
                onSend={handleSendMessage}
                disabled={queryMutation.isPending}
                loading={queryMutation.isPending}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
