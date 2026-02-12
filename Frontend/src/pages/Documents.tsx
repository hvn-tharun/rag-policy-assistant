import { useState } from 'react';
import { FiUpload, FiSearch, FiFileText, FiFolder } from 'react-icons/fi';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { UploadModal } from '@/components/documents/UploadModal';
import { Button } from '@/components/common/Button';
import { Loader } from '@/components/common/Loader';
import { EmptyState } from '@/components/common/EmptyState';
import { useDocuments, useCategories } from '@/hooks/useDocuments';
import { useAuthStore } from '@/store/authStore';

export const Documents = () => {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const { isAdmin } = useAuthStore();
  const { data, isLoading } = useDocuments(page, 20, category);
  const { data: categories } = useCategories();

  const filteredDocuments = data?.documents.filter((doc) =>
    doc.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Enhanced Header with Gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-success p-8 text-white shadow-xl mb-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <FiFolder size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Documents 📁</h1>
              <p className="text-white/90 text-lg">
                Browse and manage your policy documents
              </p>
            </div>
          </div>
          {isAdmin() && (
            <Button
              icon={<FiUpload />}
              onClick={() => setUploadModalOpen(true)}
              className="bg-white text-primary-600 hover:bg-white/90"
            >
              Upload Document
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <FiSearch size={20} />
          </div>
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Categories</option>
          {categories?.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.name} ({cat.document_count})
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <Loader size="lg" />
        </div>
      ) : filteredDocuments && filteredDocuments.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => (
              <DocumentCard key={doc.document_id} document={doc} />
            ))}
          </div>

          {data && data.total > data.page_size && (
            <div className="mt-6 flex justify-center gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="px-4 py-2 text-gray-700">
                Page {page} of {Math.ceil(data.total / data.page_size)}
              </span>
              <Button
                variant="outline"
                disabled={page >= Math.ceil(data.total / data.page_size)}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={<FiFileText size={48} />}
          title="No documents found"
          description="Upload your first document to get started"
          action={
            isAdmin() && (
              <Button
                icon={<FiUpload />}
                onClick={() => setUploadModalOpen(true)}
              >
                Upload Document
              </Button>
            )
          }
        />
      )}

      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
      />
    </div>
  );
};
