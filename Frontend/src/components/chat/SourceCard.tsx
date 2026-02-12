import { motion } from 'framer-motion';
import { FiFileText } from 'react-icons/fi';
import { Source } from '@/types/api';
import { Badge } from '@/components/common/Badge';

interface SourceCardProps {
  source: Source;
}

export const SourceCard = ({ source }: SourceCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="bg-gray-50 border border-gray-200 rounded-lg p-3"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
          <FiFileText className="text-primary" size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium text-sm text-gray-900 truncate">
              {source.document_name}
            </p>
            <Badge variant="info" size="sm">
              Page {source.page_number}
            </Badge>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Badge size="sm">{source.category}</Badge>
            <span className="text-xs text-gray-500">
              {Math.round(source.relevance_score * 100)}% relevant
            </span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{source.excerpt}</p>
        </div>
      </div>
    </motion.div>
  );
};
