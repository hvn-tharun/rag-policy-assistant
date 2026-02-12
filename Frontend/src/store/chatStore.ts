import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatSession, Message } from '@/types/chat';

interface ChatState {
  sessions: ChatSession[];
  currentSessionId: string | null;
  userId: string | null;
  createSession: (userId: string) => string;
  addMessage: (sessionId: string, message: Message) => void;
  deleteSession: (sessionId: string) => void;
  setCurrentSession: (sessionId: string) => void;
  getCurrentSession: () => ChatSession | null;
  clearCurrentSession: () => void;
  setUserId: (userId: string) => void;
  clearAllData: () => void;
  getUserSessions: () => ChatSession[];
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSessionId: null,
      userId: null,

      setUserId: (userId) => {
        set({ userId });
      },

      createSession: (userId) => {
        const newSession: ChatSession = {
          id: `session_${userId}_${Date.now()}`,
          title: 'New Chat',
          messages: [],
          created_at: new Date(),
          updated_at: new Date(),
          userId, // Associate session with user
        };
        set((state) => ({
          sessions: [newSession, ...state.sessions],
          currentSessionId: newSession.id,
          userId,
        }));
        return newSession.id;
      },

      addMessage: (sessionId, message) => {
        set((state) => ({
          sessions: state.sessions.map((session) => {
            if (session.id === sessionId) {
              const updatedMessages = [...session.messages, message];
              // Update title based on first user message
              const title =
                session.messages.length === 0 && message.type === 'user'
                  ? message.content.substring(0, 50) + '...'
                  : session.title;
              return {
                ...session,
                messages: updatedMessages,
                title,
                updated_at: new Date(),
              };
            }
            return session;
          }),
        }));
      },

      deleteSession: (sessionId) => {
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== sessionId),
          currentSessionId:
            state.currentSessionId === sessionId ? null : state.currentSessionId,
        }));
      },

      setCurrentSession: (sessionId) => {
        set({ currentSessionId: sessionId });
      },

      getCurrentSession: () => {
        const state = get();
        return (
          state.sessions.find((s) => s.id === state.currentSessionId) || null
        );
      },

      clearCurrentSession: () => {
        const state = get();
        if (state.currentSessionId) {
          set((state) => ({
            sessions: state.sessions.map((session) =>
              session.id === state.currentSessionId
                ? { ...session, messages: [] }
                : session
            ),
          }));
        }
      },

      getUserSessions: () => {
        const state = get();
        if (!state.userId) return [];
        // Filter sessions by current user
        return state.sessions.filter((session) => session.userId === state.userId);
      },

      clearAllData: () => {
        set({
          sessions: [],
          currentSessionId: null,
          userId: null,
        });
      },
    }),
    {
      name: 'chat-storage',
    }
  )
);
