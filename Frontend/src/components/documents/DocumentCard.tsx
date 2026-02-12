import { FiFileText, FiDownload, FiTrash2 } from 'react-icons/fi';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { formatDate } from '@/utils/formatters';

interface DocumentCardProps {
  document: any; // Using any temporarily to handle backend response
  onDelete?: (id: string) => void;
}

export const DocumentCard = ({ document, onDelete }: DocumentCardProps) => {
  const formatFileSize = (mb: number) => {
    if (mb < 1) return `${(mb * 1024).toFixed(0)} KB`;
    return `${mb.toFixed(2)} MB`;
  };

  return (
    <Card hover className="p-4">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
          <FiFileText className="text-primary" size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate mb-1" title={document.filename}>
            {document.filename}
          </h3>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge size="sm">{document.category || 'General'}</Badge>
            <span className="text-xs text-gray-500">
              {formatFileSize(document.size_mb || 0)}
            </span>
            {document.pages && (
              <span className="text-xs text-gray-500">{document.pages} pages</span>
            )}
          </div>
          <p className="text-xs text-gray-500">
            Modified: {formatDate(document.last_modified || document.indexed_at)}
          </p>
          {document.status && (
            <Badge 
              size="sm" 
              variant={document.status === 'indexed' ? 'success' : 'warning'}
              className="mt-1"
            >
              {document.status}
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
            title="Download"
          >
            <FiDownload size={18} />
          </button>
          {onDelete && (
            <button
              onClick={() => onDelete(document.id || document.document_id)}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors text-gray-600 hover:text-error"
              title="Delete"
            >
              <FiTrash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
};
