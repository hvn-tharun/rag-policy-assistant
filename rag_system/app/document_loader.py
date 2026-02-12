"""Universal document loader with recursive folder support."""

from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime
import hashlib

from app.logger import setup_logger


class DocumentScanner:
    """Scan directories for documents with metadata."""
    
    SUPPORTED_EXTENSIONS = {'.pdf', '.docx', '.xlsx', '.txt', '.md', '.html'}
    
    def __init__(self, root_dir: Path, recursive: bool = True):
        """Initialize document scanner.
        
        Args:
            root_dir: Root directory to scan
            recursive: Whether to scan subdirectories
        """
        self.root_dir = root_dir
        self.recursive = recursive
        self.logger = setup_logger(__name__)
    
    def scan(self) -> List[Dict[str, Any]]:
        """Scan directory for all supported documents.
        
        Returns:
            List of document metadata dictionaries
        """
        documents = []
        
        if not self.root_dir.exists():
            self.logger.error(f"Directory not found: {self.root_dir}")
            return documents
        
        # Get all files
        if self.recursive:
            pattern = "**/*"
        else:
            pattern = "*"
        
        for file_path in self.root_dir.glob(pattern):
            if file_path.is_file() and file_path.suffix.lower() in self.SUPPORTED_EXTENSIONS:
                doc_info = self._extract_metadata(file_path)
                documents.append(doc_info)
        
        self.logger.info(f"Found {len(documents)} documents in {self.root_dir}")
        return documents
    
    def _extract_metadata(self, file_path: Path) -> Dict[str, Any]:
        """Extract metadata from file.
        
        Args:
            file_path: Path to file
            
        Returns:
            Dictionary with file metadata
        """
        stat = file_path.stat()
        
        # Calculate relative path from root
        try:
            relative_path = file_path.relative_to(self.root_dir)
        except ValueError:
            relative_path = file_path
        
        # Extract category from folder structure
        category = self._extract_category(relative_path)
        
        # Extract policy ID from filename (if present)
        policy_id = self._extract_policy_id(file_path.name)
        
        # Calculate file hash for change detection
        file_hash = self._calculate_hash(file_path)
        
        return {
            "file_path": file_path,
            "relative_path": str(relative_path),
            "filename": file_path.name,
            "extension": file_path.suffix.lower(),
            "size_bytes": stat.st_size,
            "size_mb": round(stat.st_size / (1024 * 1024), 2),
            "last_modified": datetime.fromtimestamp(stat.st_mtime).isoformat(),
            "category": category,
            "policy_id": policy_id,
            "file_hash": file_hash
        }
    
    def _extract_category(self, relative_path: Path) -> str:
        """Extract category from folder structure.
        
        Args:
            relative_path: Relative path from root
            
        Returns:
            Category name
        """
        parts = relative_path.parts
        if len(parts) > 1:
            # Use parent folder as category
            return parts[-2]
        return "General"
    
    def _extract_policy_id(self, filename: str) -> Optional[str]:
        """Extract policy ID from filename.
        
        Args:
            filename: Document filename
            
        Returns:
            Policy ID if found, else None
        """
        import re
        
        # Pattern: P001, P-001, P_001, etc.
        patterns = [
            r'P[-_]?(\d{3,4})',  # P001, P-001, P_001
            r'POL[-_]?(\d{3,4})',  # POL001
            r'HRO[-_]?P[-_]?(\d{3,4})',  # HRO-P001
        ]
        
        for pattern in patterns:
            match = re.search(pattern, filename, re.IGNORECASE)
            if match:
                return f"P{match.group(1)}"
        
        return None
    
    def _calculate_hash(self, file_path: Path) -> str:
        """Calculate MD5 hash of file for change detection.
        
        Args:
            file_path: Path to file
            
        Returns:
            MD5 hash string
        """
        try:
            hash_md5 = hashlib.md5()
            with open(file_path, "rb") as f:
                for chunk in iter(lambda: f.read(4096), b""):
                    hash_md5.update(chunk)
            return hash_md5.hexdigest()
        except Exception as e:
            self.logger.warning(f"Failed to calculate hash for {file_path}: {e}")
            return ""
    
    def get_statistics(self, documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Get statistics about scanned documents.
        
        Args:
            documents: List of document metadata
            
        Returns:
            Statistics dictionary
        """
        if not documents:
            return {}
        
        # Count by extension
        by_extension = {}
        for doc in documents:
            ext = doc['extension']
            by_extension[ext] = by_extension.get(ext, 0) + 1
        
        # Count by category
        by_category = {}
        for doc in documents:
            cat = doc['category']
            by_category[cat] = by_category.get(cat, 0) + 1
        
        # Calculate total size
        total_size_mb = sum(doc['size_mb'] for doc in documents)
        
        return {
            "total_documents": len(documents),
            "by_extension": by_extension,
            "by_category": by_category,
            "total_size_mb": round(total_size_mb, 2),
            "avg_size_mb": round(total_size_mb / len(documents), 2)
        }
