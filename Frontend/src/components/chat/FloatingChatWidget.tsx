import { useState, useRef, useEffect } from 'react';
import { FiMessageCircle, FiX, FiMinimize2, FiMaximize2, FiPlus, FiTrash2, FiHelpCircle } from 'react-icons/fi';
import { motion, useAnimation, PanInfo } from 'framer-motion';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useChatStore } from '@/store/chatStore';
import { useQueryMutation } from '@/hooks/useQuery';
import { Message } from '@/types/chat';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

interface FloatingChatWidgetProps {
  defaultOpen?: boolean;
}

// Configuration
const WIDGET_CONFIG = {
  returnDelay: 5000,        // 5 seconds before returning home
  snapThreshold: 50,        // Distance to snap to edge
  autoHideDelay: 100,       // Delay before hiding on scroll
  defaultPosition: { x: 0, y: 0 }, // Bottom-right (relative to container)
};

export const FloatingChatWidget = ({ defaultOpen = false }: FloatingChatWidgetProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [position, setPosition] = useState(WIDGET_CONFIG.defaultPosition);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const returnTimeoutRef = useRef<NodeJS.Timeout>();
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();
  const controls = useAnimation();
  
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
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentSession?.messages, isOpen, isMinimized]);

  // Auto-hide on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) return; // Don't hide if chat is open
      
      setIsHidden(true);
      
      // Clear existing timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      
      // Show again after scroll stops
      scrollTimeoutRef.current = setTimeout(() => {
        setIsHidden(false);
      }, 1000);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [isOpen]);

  // Handle drag end - snap to edges and return home after delay
  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const finalX = position.x + info.offset.x;
    const finalY = position.y + info.offset.y;
    
    // Snap to nearest edge (left or right)
    let snappedX = finalX;
    const distanceToLeft = Math.abs(finalX);
    const distanceToRight = Math.abs(windowWidth - 80 - finalX);
    
    if (distanceToLeft < WIDGET_CONFIG.snapThreshold) {
      snappedX = 24; // Snap to left with padding
    } else if (distanceToRight < WIDGET_CONFIG.snapThreshold) {
      snappedX = windowWidth - 104; // Snap to right with padding
    }
    
    // Keep within vertical bounds
    const snappedY = Math.max(80, Math.min(windowHeight - 100, finalY));
    
    setPosition({ x: snappedX, y: snappedY });
    
    // Animate to snapped position
    controls.start({
      x: snappedX,
      y: snappedY,
      transition: { type: 'spring', stiffness: 300, damping: 30 }
    });
    
    // Clear existing timeout
    if (returnTimeoutRef.current) {
      clearTimeout(returnTimeoutRef.current);
    }
    
    // Return to home position after delay
    returnTimeoutRef.current = setTimeout(() => {
      setPosition(WIDGET_CONFIG.defaultPosition);
      controls.start({
        x: 0,
        y: 0,
        transition: { 
          type: 'spring', 
          stiffness: 100, 
          damping: 20,
          duration: 0.8
        }
      });
    }, WIDGET_CONFIG.returnDelay);
  };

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
              💡 <strong>Tip:</strong> Drag the chat icon to move it around!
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

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (returnTimeoutRef.current) {
        clearTimeout(returnTimeoutRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  if (!isOpen) {
    return (
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        animate={controls}
        initial={{ x: 0, y: 0 }}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 50,
          touchAction: 'none',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`transition-opacity duration-300 ${isHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        <motion.button
          onClick={() => !isDragging && setIsOpen(true)}
          className={`relative w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 text-white rounded-full shadow-2xl flex items-center justify-center group cursor-move ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          title="Open Chat Assistant (Drag to move)"
          animate={{
            boxShadow: isDragging
              ? '0 20px 60px rgba(99, 102, 241, 0.5)'
              : '0 10px 40px rgba(99, 102, 241, 0.3)',
          }}
        >
          {/* Drag handle indicator */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-1 opacity-40">
            <div className="w-1 h-1 bg-white rounded-full" />
            <div className="w-1 h-1 bg-white rounded-full" />
            <div className="w-1 h-1 bg-white rounded-full" />
          </div>

          {/* Icon */}
          <motion.div
            animate={{
              scale: isDragging ? 1.2 : 1,
              rotate: isDragging ? 10 : 0,
            }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <FiMessageCircle size={28} />
          </motion.div>

          {/* Glow effect */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"
            animate={{
              opacity: isDragging ? 0.7 : 0,
            }}
          />

          {/* Unread badge */}
          {currentSession && currentSession.messages.length > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white"
            >
              {currentSession.messages.length}
            </motion.span>
          )}

          {/* Pulse ring */}
          {!isDragging && (
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-primary-400"
              animate={{
                scale: [1, 1.3, 1.3, 1],
                opacity: [0.5, 0, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )}
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed bottom-6 right-6 z-50 flex flex-col"
    >
      {/* Chat Window */}
      <motion.div
        animate={{
          height: isMinimized ? 64 : 600,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden w-[400px] md:w-[450px] flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-3 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <FiMessageCircle size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Policy Assistant</h3>
              <p className="text-xs text-white/80">
                {currentSession?.messages.length || 0} messages
              </p>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={showHelp}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Help"
            >
              <FiHelpCircle size={18} />
            </button>
            <button
              onClick={handleNewChat}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="New Chat"
            >
              <FiPlus size={18} />
            </button>
            {currentSession && currentSession.messages.length > 0 && (
              <button
                onClick={handleClearChat}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Clear Chat"
              >
                <FiTrash2 size={18} />
              </button>
            )}
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title={isMinimized ? 'Maximize' : 'Minimize'}
            >
              {isMinimized ? <FiMaximize2 size={18} /> : <FiMinimize2 size={18} />}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Close"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* Messages */}
        {!isMinimized && (
          <>
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              <MessageList 
                messages={currentSession?.messages || []} 
                onSuggestedPrompt={handleSuggestedPrompt}
                isLoading={queryMutation.isPending}
              />
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 bg-white p-3">
              <ChatInput
                onSend={handleSendMessage}
                disabled={queryMutation.isPending}
                loading={queryMutation.isPending}
              />
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};
