import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiX, FiFileText, FiMessageSquare } from 'react-icons/fi';
import { useDocuments } from '@/hooks/useDocuments';
import { useQueryHistory } from '@/hooks/useQuery';
import { ROUTES } from '@/utils/constants';

interface InlineSearchProps {
  onClose?: () => void;
}

export const InlineSearch = ({ onClose }: InlineSearchProps) => {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const { data: documentsData } = useDocuments(1, 20);
  const { data: historyData } = useQueryHistory(10, 0);

  const hasResults = query.trim().length > 0;

  const filteredDocuments = documentsData?.documents.filter(
    (doc) =>
      doc.filename.toLowerCase().includes(query.toLowerCase()) ||
      doc.category?.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  const filteredQueries = historyData?.history.filter((item) =>
    item.question.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  useEffect(() => {
    if (isExpanded) {
      inputRef.current?.focus();
    }
  }, [isExpanded]);

  const handleClose = () => {
    setIsExpanded(false);
    setQuery('');
    onClose?.();
  };

  return (
    <div className="relative">
      {/* Search Button/Input */}
      <div
        className={`flex items-center gap-2 bg-gray-50 hover:bg-gray-100 transition-all rounded-lg px-3 py-1.5 border border-gray-200 ${
          isExpanded ? 'min-w-[400px]' : 'min-w-[300px] cursor-pointer'
        }`}
        onClick={() => !isExpanded && setIsExpanded(true)}
      >
        <FiSearch className="text-gray-400 flex-shrink-0" size={16} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents, policies..."
          className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
          onFocus={() => setIsExpanded(true)}
        />
        {isExpanded && query && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
            }}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <FiX className="text-gray-400" size={14} />
          </button>
        )}
        {!isExpanded && (
          <kbd className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-gray-500 bg-white border border-gray-200 rounded">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Dropdown Results */}
      {isExpanded && hasResults && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={handleClose}
          />

          {/* Results Dropdown */}
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[500px] overflow-y-auto">
            {/* Documents */}
            {filteredDocuments && filteredDocuments.length > 0 && (
              <div className="p-2">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                  Documents
                </div>
                {filteredDocuments.map((doc) => (
                  <button
                    key={doc.document_id}
                    onClick={() => {
                      navigate(ROUTES.DOCUMENTS);
                      handleClose();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FiFileText className="text-blue-600" size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.filename}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {doc.category || 'Uncategorized'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Queries */}
            {filteredQueries && filteredQueries.length > 0 && (
              <div className="p-2 border-t border-gray-100">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                  Recent Queries
                </div>
                {filteredQueries.map((item) => (
                  <button
                    key={item.query_id}
                    onClick={() => {
                      navigate(ROUTES.HISTORY);
                      handleClose();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FiMessageSquare className="text-purple-600" size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.question}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* No Results */}
            {(!filteredDocuments || filteredDocuments.length === 0) &&
              (!filteredQueries || filteredQueries.length === 0) && (
                <div className="p-8 text-center">
                  <p className="text-sm text-gray-500">No results found</p>
                </div>
              )}
          </div>
        </>
      )}
    </div>
  );
};
