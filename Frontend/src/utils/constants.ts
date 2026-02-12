export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'RAGify';

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  CHAT: '/chat',
  DOCUMENTS: '/documents',
  ANALYTICS: '/analytics',
  HISTORY: '/history',
  SETTINGS: '/settings',
  ADMIN: '/admin',
} as const;

export const QUERY_KEYS = {
  HEALTH: 'health',
  QUERY: 'query',
  HISTORY: 'history',
  DOCUMENTS: 'documents',
  ANALYTICS: 'analytics',
  CATEGORIES: 'categories',
} as const;

export const FILE_TYPES = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  DOC: 'application/msword',
  TXT: 'text/plain',
} as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;
