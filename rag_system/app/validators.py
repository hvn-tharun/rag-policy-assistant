"""Input validation and sanitization."""

import re
from typing import Tuple


class QueryValidator:
    """Validate and sanitize user queries."""
    
    # Maximum query length
    MAX_QUERY_LENGTH = 500
    
    # Minimum query length
    MIN_QUERY_LENGTH = 3
    
    # Blocked patterns (SQL injection, XSS, etc.)
    BLOCKED_PATTERNS = [
        r'<script',
        r'javascript:',
        r'onerror=',
        r'onclick=',
        r'DROP\s+TABLE',
        r'DELETE\s+FROM',
        r'INSERT\s+INTO',
        r'UPDATE\s+.*\s+SET',
    ]
    
    @classmethod
    def validate(cls, query: str) -> Tuple[bool, str]:
        """Validate query.
        
        Args:
            query: User query
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        # Check if empty
        if not query or not query.strip():
            return False, "Query cannot be empty"
        
        query = query.strip()
        
        # Check length
        if len(query) < cls.MIN_QUERY_LENGTH:
            return False, f"Query too short (minimum {cls.MIN_QUERY_LENGTH} characters)"
        
        if len(query) > cls.MAX_QUERY_LENGTH:
            return False, f"Query too long (maximum {cls.MAX_QUERY_LENGTH} characters)"
        
        # Check for blocked patterns
        for pattern in cls.BLOCKED_PATTERNS:
            if re.search(pattern, query, re.IGNORECASE):
                return False, "Query contains invalid content"
        
        return True, ""
    
    @classmethod
    def sanitize(cls, query: str) -> str:
        """Sanitize query.
        
        Args:
            query: User query
            
        Returns:
            Sanitized query
        """
        # Remove extra whitespace
        query = ' '.join(query.split())
        
        # Remove control characters
        query = ''.join(char for char in query if ord(char) >= 32 or char == '\n')
        
        return query.strip()
