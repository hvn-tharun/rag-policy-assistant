import { useState, useRef, useEffect } from 'react';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { ChatHistory } from './ChatHistory';
import { useChatStore } from '@/store/chatStore';
import { useQueryMutation } from '@/hooks/useQuery';
import { Message } from '@/types/chat';
import { FiPlus, FiTrash2, FiMenu, FiX, FiHelpCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

export const ChatInterface = () => {
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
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
    // Create session only if user is set and no current session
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
    <div className="flex h-[calc(100vh-12rem)] gap-4 relative">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setShowHistory(!showHistory)}
        className="lg:hidden fixed bottom-24 right-6 z-50 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-primary-700 transition-colors"
      >
        {showHistory ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Sidebar */}
      {showHistory && (
        <>
          {/* Overlay for mobile */}
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setShowHistory(false)}
          />
          <div className="fixed lg:relative inset-y-0 left-0 z-40 w-80 lg:w-80 flex-shrink-0">
            <ChatHistory onClose={() => setShowHistory(false)} />
          </div>
        </>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {!showHistory && (
                <button
                  onClick={() => setShowHistory(true)}
                  className="lg:hidden p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <FiMenu size={20} />
                </button>
              )}
              <div>
                <h2 className="text-lg font-semibold">
                  {currentSession?.title || 'New Conversation'}
                </h2>
                <p className="text-xs text-white/80">
                  {currentSession?.messages.length || 0} messages
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={showHelp}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Help"
              >
                <FiHelpCircle size={20} />
              </button>
              <button
                onClick={handleNewChat}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="New Chat"
              >
                <FiPlus size={20} />
              </button>
              {currentSession && currentSession.messages.length > 0 && (
                <button
                  onClick={handleClearChat}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  title="Clear Chat"
                >
                  <FiTrash2 size={20} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <MessageList 
            messages={currentSession?.messages || []} 
            onSuggestedPrompt={handleSuggestedPrompt}
            isLoading={queryMutation.isPending}
          />
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 bg-white p-4">
          <ChatInput
            onSend={handleSendMessage}
            disabled={queryMutation.isPending}
            loading={queryMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
};
