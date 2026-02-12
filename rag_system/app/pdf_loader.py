"""PDF loading and text extraction."""

from pathlib import Path
from typing import List, Dict, Any
import pypdf

from app.logger import setup_logger


class PDFLoader:
    """Load and extract text from PDF files."""

    def __init__(self, data_dir: Path) -> None:
        """Initialize PDF loader.
        
        Args:
            data_dir: Directory containing PDF files
        """
        self.data_dir = data_dir
        self.logger = setup_logger(__name__)

    def load_pdfs(self, file_list: List[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Load PDF files from data directory or file list.
        
        Args:
            file_list: Optional list of file metadata from DocumentScanner
        
        Returns:
            List of documents with text and metadata
        """
        documents = []
        
        if file_list:
            # Use provided file list
            pdf_files = [f for f in file_list if f['extension'] == '.pdf']
            self.logger.info(f"Loading {len(pdf_files)} PDFs from file list")
        else:
            # Fallback: scan directory directly
            pdf_files = list(self.data_dir.glob("*.pdf"))
            if not pdf_files:
                raise FileNotFoundError(f"No PDF files found in {self.data_dir}")
            pdf_files = [{"file_path": p} for p in pdf_files]
        
        for file_info in pdf_files:
            file_path = file_info.get('file_path')
            if isinstance(file_path, str):
                file_path = Path(file_path)
            
            try:
                docs = self._extract_text_from_pdf(file_path, file_info)
                documents.extend(docs)
                self.logger.debug(f"Loaded {len(docs)} pages from {file_path.name}")
            except Exception as e:
                self.logger.error(f"Failed to load {file_path}: {e}")
                continue
        
        return documents

    def _extract_text_from_pdf(
        self,
        pdf_path: Path,
        file_metadata: Dict[str, Any] = None
    ) -> List[Dict[str, Any]]:
        """Extract text page-by-page from a PDF file.
        
        Args:
            pdf_path: Path to PDF file
            file_metadata: Optional metadata from DocumentScanner
            
        Returns:
            List of documents with text and metadata
        """
        documents = []
        
        with open(pdf_path, "rb") as file:
            reader = pypdf.PdfReader(file)
            
            for page_num, page in enumerate(reader.pages, start=1):
                text = page.extract_text()
                
                # Skip empty pages
                if not text or not text.strip():
                    continue
                
                # Build metadata
                metadata = {
                    "source_file": pdf_path.name,
                    "page_number": page_num,
                    "total_pages": len(reader.pages)
                }
                
                # Add enhanced metadata if available
                if file_metadata:
                    metadata.update({
                        "source_path": file_metadata.get('relative_path', str(pdf_path)),
                        "category": file_metadata.get('category', 'General'),
                        "policy_id": file_metadata.get('policy_id'),
                        "file_size_mb": file_metadata.get('size_mb'),
                        "last_modified": file_metadata.get('last_modified'),
                        "file_hash": file_metadata.get('file_hash')
                    })
                
                documents.append({
                    "text": text.strip(),
                    "metadata": metadata
                })
        
        return documents
