import { useState, useRef } from 'react';
import { FiUpload, FiX, FiFileText } from 'react-icons/fi';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { useUploadDocument, useCategories } from '@/hooks/useDocuments';
import { isValidFileType } from '@/utils/validators';
import toast from 'react-hot-toast';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UploadModal = ({ isOpen, onClose }: UploadModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadDocument();
  const { data: categories } = useCategories();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!isValidFileType(file)) {
      toast.error('Invalid file type. Please upload PDF, DOCX, DOC, or TXT files.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }
    setFile(file);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      await uploadMutation.mutateAsync({ file, category: category || undefined });
      setFile(null);
      setCategory('');
      onClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    setFile(null);
    setCategory('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload Document" size="md">
      <div className="p-6">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-primary bg-primary/5'
              : 'border-gray-300 hover:border-primary'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <FiUpload className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-700 mb-2">
            Drag and drop your file here, or{' '}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-primary hover:underline"
            >
              browse
            </button>
          </p>
          <p className="text-sm text-gray-500">
            Supported formats: PDF, DOCX, DOC, TXT (Max 10MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleChange}
            accept=".pdf,.docx,.doc,.txt"
            className="hidden"
          />
        </div>

        {file && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FiFileText className="text-primary" size={24} />
              <div>
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="text-gray-400 hover:text-error transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>
        )}

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category (Optional)
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Select a category</option>
            {categories?.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="outline" onClick={handleClose} fullWidth>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!file}
            loading={uploadMutation.isPending}
            fullWidth
          >
            Upload
          </Button>
        </div>
      </div>
    </Modal>
  );
};
