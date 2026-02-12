import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { documentService } from '@/services/documents';
import { QUERY_KEYS } from '@/utils/constants';
import toast from 'react-hot-toast';

export const useDocuments = (page = 1, pageSize = 20, category?: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.DOCUMENTS, page, pageSize, category],
    queryFn: () => documentService.getDocuments(page, pageSize, category),
  });
};

export const useUploadDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, category }: { file: File; category?: string }) =>
      documentService.uploadDocument(file, category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DOCUMENTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ANALYTICS] });
      toast.success('Document uploaded successfully!');
    },
    onError: () => {
      toast.error('Failed to upload document.');
    },
  });
};

export const useCategories = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.CATEGORIES],
    queryFn: documentService.getCategories,
  });
};
