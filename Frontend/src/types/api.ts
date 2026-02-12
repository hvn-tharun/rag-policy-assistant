export interface HealthResponse {
  status: string;
  version: string;
  documents_indexed: number;
  uptime_seconds: number;
  timestamp: string;
}

export interface Source {
  document_name: string;
  page_number: number;
  category: string;
  relevance_score: number;
  excerpt: string;
  policy_id?: string;
}

export interface QueryRequest {
  question: string;
  filters?: Record<string, any>;
  session_id?: string;
  include_sources?: boolean;
}

export interface QueryResponse {
  query_id: string;
  answer: string;
  sources: Source[];
  processing_time: number;
  confidence: number;
  timestamp: string;
}

export interface QueryHistory {
  query_id: string;
  question: string;
  answer: string;
  sources: Source[];
  timestamp: string;
  processing_time: number;
  confidence: number;
  user_id: string;
}

export interface HistoryResponse {
  history: QueryHistory[];
  total: number;
}

export interface Document {
  document_id: string;
  filename: string;
  category: string;
  size_mb: number;
  page_count?: number;
  upload_date: string;
  last_modified: string;
  policy_id?: string;
  extension: string;
}

export interface DocumentsResponse {
  documents: Document[];
  total: number;
  page: number;
  page_size: number;
}

export interface UploadResponse {
  document_id: string;
  filename: string;
  status: string;
  message: string;
}

export interface Analytics {
  total_documents: number;
  total_chunks: number;
  by_category: Record<string, number>;
  by_extension: Record<string, number>;
  total_size_mb: number;
  total_queries: number;
  avg_response_time: number;
  success_rate: number;
}

export interface Category {
  name: string;
  document_count: number;
  total_size_mb: number;
}

export interface FeedbackRequest {
  query_id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
}

export interface FeedbackResponse {
  message: string;
  feedback_id: string;
}
