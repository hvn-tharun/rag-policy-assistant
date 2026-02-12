import { useMutation, useQuery } from '@tanstack/react-query';
import { queryService } from '@/services/queries';
import { QueryRequest } from '@/types/api';
import { QUERY_KEYS } from '@/utils/constants';
import toast from 'react-hot-toast';

export const useQueryMutation = () => {
  return useMutation({
    mutationFn: (data: QueryRequest) => queryService.query(data),
    onError: () => {
      toast.error('Failed to process query. Please try again.');
    },
  });
};

export const useQueryHistory = (limit = 50, offset = 0) => {
  return useQuery({
    queryKey: [QUERY_KEYS.HISTORY, limit, offset],
    queryFn: () => queryService.getHistory(limit, offset),
  });
};

export const useFeedback = () => {
  return useMutation({
    mutationFn: queryService.submitFeedback,
    onSuccess: () => {
      toast.success('Thank you for your feedback!');
    },
    onError: () => {
      toast.error('Failed to submit feedback.');
    },
  });
};
