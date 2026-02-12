import { useQuery } from '@tanstack/react-query';
import { documentService } from '@/services/documents';
import { QUERY_KEYS } from '@/utils/constants';

export const useAnalytics = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.ANALYTICS],
    queryFn: documentService.getAnalytics,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

export const useHealth = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.HEALTH],
    queryFn: documentService.getHealth,
    refetchInterval: 10000, // Refetch every 10 seconds
  });
};
