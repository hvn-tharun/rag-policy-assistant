import { useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Loader } from '@/components/common/Loader';
import { EmptyState } from '@/components/common/EmptyState';
import { SourceCard } from '@/components/chat/SourceCard';
import { useQueryHistory } from '@/hooks/useQuery';
import { formatDateTime, formatDuration } from '@/utils/formatters';

export const History = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { data, isLoading } = useQueryHistory(50, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Query History</h1>
        <p className="text-gray-600">
          View your past queries and their responses
        </p>
      </div>

      {data && data.history.length > 0 ? (
        <div className="space-y-4">
          {data.history.map((item) => (
            <Card key={item.query_id} className="p-6">
              <div
                className="cursor-pointer"
                onClick={() =>
                  setExpandedId(expandedId === item.query_id ? null : item.query_id)
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {item.question}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span>{formatDateTime(item.timestamp)}</span>
                      <Badge
                        variant={item.confidence > 0.7 ? 'success' : 'warning'}
                        size="sm"
                      >
                        {Math.round(item.confidence * 100)}% confident
                      </Badge>
                      <span>{formatDuration(item.processing_time)}</span>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    {expandedId === item.query_id ? (
                      <FiChevronUp size={20} />
                    ) : (
                      <FiChevronDown size={20} />
                    )}
                  </button>
                </div>

                {expandedId === item.query_id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-900 mb-2">Answer:</h4>
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {item.answer}
                      </p>
                    </div>

                    {item.sources && item.sources.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">
                          Sources ({item.sources.length}):
                        </h4>
                        <div className="space-y-2">
                          {item.sources.map((source, index) => (
                            <SourceCard key={index} source={source} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No query history"
          description="Your query history will appear here once you start asking questions"
        />
      )}
    </div>
  );
};
