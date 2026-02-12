import api from './api';
import {
  DocumentsResponse,
  UploadResponse,
  Category,
  Analytics,
  HealthResponse,
} from '@/types/api';

export const documentService = {
  async getDocuments(
    page = 1,
    pageSize = 20,
    category?: string
  ): Promise<DocumentsResponse> {
    const response = await api.get<DocumentsResponse>('/api/v1/documents', {
      params: {
        page,
        page_size: pageSize,
        category,
      },
    });
    return response.data;
  },

  async uploadDocument(file: File, category?: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (category) {
      formData.append('category', category);
    }

    const response = await api.post<UploadResponse>(
      '/api/v1/documents/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async getCategories(): Promise<Category[]> {
    const response = await api.get<Category[]>('/api/v1/categories');
    return response.data;
  },

  async getAnalytics(): Promise<Analytics> {
    const response = await api.get<Analytics>('/api/v1/analytics');
    return response.data;
  },

  async getHealth(): Promise<HealthResponse> {
    const response = await api.get<HealthResponse>('/api/v1/health');
    return response.data;
  },
};
