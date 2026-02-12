import api from './api';
import {
  QueryRequest,
  QueryResponse,
  HistoryResponse,
  FeedbackRequest,
  FeedbackResponse,
} from '@/types/api';

export const queryService = {
  async query(data: QueryRequest): Promise<QueryResponse> {
    const response = await api.post<QueryResponse>('/api/v1/query', data);
    return response.data;
  },

  async getHistory(limit = 50, offset = 0): Promise<HistoryResponse> {
    const response = await api.get<HistoryResponse>('/api/v1/history', {
      params: { limit, offset },
    });
    return response.data;
  },

  async submitFeedback(data: FeedbackRequest): Promise<FeedbackResponse> {
    const response = await api.post<FeedbackResponse>('/api/v1/feedback', data);
    return response.data;
  },
};
