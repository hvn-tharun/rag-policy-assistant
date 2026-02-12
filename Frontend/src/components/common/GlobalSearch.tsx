import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiSearch, 
  FiX, 
  FiFileText, 
  FiMessageSquare, 
  FiClock, 
  FiFolder,
  FiArrowRight
} from 'react-icons/fi';
import { useDocuments } from '@/hooks/useDocuments';
import { useQueryHistory } from '@/hooks/useQuery';
import { ROUTES } from '@/utils/constants';
import { formatRelativeTime } from '@/utils/formatters';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchCategory = 'all' | 'documents' | 'queries' | 'actions';

interface SearchResult {
  id: string;
  type: 'document' | 'query' | 'action';
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: () => void;
  category?: string;
  timestamp?: Date;
}

// Search Result Item Component
const SearchResultItem = ({
  result,
  isSelected,
  onSelect,
  onHover,
}: {
  result: SearchResult;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
}) => (
  <button
    onClick={onSelect}
    onMouseEnter={onHover}
    className={`w-full flex items-center gap-4 px-5 py-3 transition-colors ${
      isSelected
        ? 'bg-primary-50 border-l-4 border-primary-600'
        : 'hover:bg-gray-50 border-l-4 border-transparent'
    }`}
  >
    <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
      {result.icon}
    </div>
    <div className="flex-1 text-left">
      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
        {result.title}
      </p>
      {result.subtitle && (
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
          {result.subtitle}
        </p>
      )}
    </div>
    {isSelected && (
      <FiArrowRight className="text-primary-600 flex-shrink-0" size={16} />
    )}
  </button>
);

export const GlobalSearch = ({ isOpen, onClose }: GlobalSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { createSession } = useChatStore();
  const { user } = useAuthStore();

  // Fetch data
  const { data: documentsData } = useDocuments(1, 100);
  const { data: historyData } = useQueryHistory(50, 0);

  // Quick actions
  const quickActions: SearchResult[] = [
    {
      id: 'action-new-chat',
      type: 'action',
      title: 'Start New Chat',
      subtitle: 'Begin a new conversation',
      icon: <FiMessageSquare className="text-primary-600" />,
      action: () => {
        if (user?.user_id) {
          createSession(user.user_id);
          toast.success('New chat started');
          navigate(ROUTES.CHAT);
          onClose();
        }
      },
    },
    {
      id: 'action-browse-docs',
      type: 'action',
      title: 'Browse Documents',
      subtitle: 'View all uploaded documents',
      icon: <FiFileText className="text-secondary-600" />,
      action: () => {
        navigate(ROUTES.DOCUMENTS);
        onClose();
      },
    },
    {
      id: 'action-view-history',
      type: 'action',
      title: 'View Query History',
      subtitle: 'See all past queries',
      icon: <FiClock className="text-green-600" />,
      action: () => {
        navigate(ROUTES.HISTORY);
        onClose();
      },
    },
    {
      id: 'action-analytics',
      type: 'action',
      title: 'View Analytics',
      subtitle: 'System insights and metrics',
      icon: <FiFolder className="text-orange-600" />,
      action: () => {
        navigate(ROUTES.ANALYTICS);
        onClose();
      },
    },
  ];

  // Search results with proper category filtering
  const searchResults = useMemo(() => {
    const results: SearchResult[] = [];

    // If no search query, show quick actions only
    if (!searchQuery.trim()) {
      if (selectedCategory === 'all' || selectedCategory === 'actions') {
        return quickActions;
      }
      return [];
    }

    const query = searchQuery.toLowerCase();

    // Search documents
    if (selectedCategory === 'all' || selectedCategory === 'documents') {
      documentsData?.documents
        .filter(
          (doc) =>
            doc.filename.toLowerCase().includes(query) ||
            doc.category?.toLowerCase().includes(query)
        )
        .slice(0, 10) // Limit results
        .forEach((doc) => {
          results.push({
            id: `doc-${doc.document_id}`,
            type: 'document',
            title: doc.filename,
            subtitle: `${doc.category || 'Uncategorized'} • ${doc.chunks_count} chunks`,
            icon: <FiFileText className="text-blue-600" />,
            category: doc.category,
            action: () => {
              navigate(ROUTES.DOCUMENTS);
              onClose();
            },
          });
        });
    }

    // Search query history
    if (selectedCategory === 'all' || selectedCategory === 'queries') {
      historyData?.history
        .filter((item) => item.question.toLowerCase().includes(query))
        .slice(0, 10) // Limit results
        .forEach((item) => {
          results.push({
            id: `query-${item.query_id}`,
            type: 'query',
            title: item.question,
            subtitle: formatRelativeTime(item.timestamp),
            icon: <FiMessageSquare className="text-purple-600" />,
            timestamp: new Date(item.timestamp),
            action: () => {
              navigate(ROUTES.HISTORY);
              onClose();
            },
          });
        });
    }

    // Search actions
    if (selectedCategory === 'all' || selectedCategory === 'actions') {
      quickActions
        .filter(
          (action) =>
            action.title.toLowerCase().includes(query) ||
            action.subtitle?.toLowerCase().includes(query)
        )
        .forEach((action) => results.push(action));
    }

    return results;
  }, [searchQuery, selectedCategory, documentsData, historyData, quickActions, navigate, onClose]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < searchResults.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (searchResults[selectedIndex]) {
            searchResults[selectedIndex].action();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        case 'Tab':
          e.preventDefault();
          // Cycle through categories
          const categories: SearchCategory[] = ['all', 'documents', 'queries', 'actions'];
          const currentIndex = categories.indexOf(selectedCategory);
          const nextIndex = (currentIndex + 1) % categories.length;
          setSelectedCategory(categories[nextIndex]);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, searchResults, onClose, selectedCategory]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchResults]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Search Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-200">
          <FiSearch className="text-gray-400" size={20} />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents, queries, or actions..."
            className="flex-1 bg-transparent border-none outline-none text-base text-gray-900 placeholder-gray-400"
          />
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiX className="text-gray-400" size={18} />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100 bg-gray-50">
          {[
            { value: 'all', label: 'All' },
            { value: 'documents', label: 'Documents' },
            { value: 'queries', label: 'Queries' },
            { value: 'actions', label: 'Actions' },
          ].map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value as SearchCategory)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="py-2">
              {/* Group results by type when showing all */}
              {selectedCategory === 'all' && searchQuery.trim() ? (
                <>
                  {/* Documents Section */}
                  {searchResults.filter(r => r.type === 'document').length > 0 && (
                    <div className="mb-2">
                      <div className="px-5 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                        Documents
                      </div>
                      {searchResults
                        .filter(r => r.type === 'document')
                        .map((result, index) => (
                          <SearchResultItem
                            key={result.id}
                            result={result}
                            isSelected={index === selectedIndex}
                            onSelect={() => {
                              setSelectedIndex(index);
                              result.action();
                            }}
                            onHover={() => setSelectedIndex(index)}
                          />
                        ))}
                    </div>
                  )}

                  {/* Queries Section */}
                  {searchResults.filter(r => r.type === 'query').length > 0 && (
                    <div className="mb-2">
                      <div className="px-5 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                        Recent Queries
                      </div>
                      {searchResults
                        .filter(r => r.type === 'query')
                        .map((result, index) => (
                          <SearchResultItem
                            key={result.id}
                            result={result}
                            isSelected={index === selectedIndex}
                            onSelect={() => {
                              setSelectedIndex(index);
                              result.action();
                            }}
                            onHover={() => setSelectedIndex(index)}
                          />
                        ))}
                    </div>
                  )}

                  {/* Actions Section */}
                  {searchResults.filter(r => r.type === 'action').length > 0 && (
                    <div className="mb-2">
                      <div className="px-5 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                        Quick Actions
                      </div>
                      {searchResults
                        .filter(r => r.type === 'action')
                        .map((result, index) => (
                          <SearchResultItem
                            key={result.id}
                            result={result}
                            isSelected={index === selectedIndex}
                            onSelect={() => {
                              setSelectedIndex(index);
                              result.action();
                            }}
                            onHover={() => setSelectedIndex(index)}
                          />
                        ))}
                    </div>
                  )}
                </>
              ) : (
                // Single category or no search query
                searchResults.map((result, index) => (
                  <SearchResultItem
                    key={result.id}
                    result={result}
                    isSelected={index === selectedIndex}
                    onSelect={() => {
                      setSelectedIndex(index);
                      result.action();
                    }}
                    onHover={() => setSelectedIndex(index)}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="py-12 text-center">
              <FiSearch className="mx-auto text-gray-300 mb-3" size={48} />
              <p className="text-gray-500 font-medium">
                {searchQuery.trim() ? 'No results found' : 'Start typing to search'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {searchQuery.trim() 
                  ? 'Try adjusting your search query or category filter'
                  : 'Search documents, queries, or use quick actions'
                }
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold">
                ↑↓
              </kbd>
              <span>Navigate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold">
                Tab
              </kbd>
              <span>Category</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold">
                ↵
              </kbd>
              <span>Select</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-semibold">
                ESC
              </kbd>
              <span>Close</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
    </div>
  );
};
