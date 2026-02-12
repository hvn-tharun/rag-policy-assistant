"""Metrics collection for monitoring."""

import time
from typing import Dict, List
from dataclasses import dataclass, field
from datetime import datetime
import json
from pathlib import Path


@dataclass
class QueryMetrics:
    """Metrics for a single query."""
    query: str
    timestamp: str
    retrieval_time: float
    generation_time: float
    total_time: float
    num_chunks_retrieved: int
    answer_length: int
    success: bool
    error: str = ""


class MetricsCollector:
    """Collect and store system metrics."""
    
    def __init__(self, metrics_file: Path):
        """Initialize metrics collector.
        
        Args:
            metrics_file: Path to store metrics
        """
        self.metrics_file = metrics_file
        self.metrics_file.parent.mkdir(parents=True, exist_ok=True)
        self.queries: List[QueryMetrics] = []
    
    def record_query(self, metrics: QueryMetrics) -> None:
        """Record query metrics.
        
        Args:
            metrics: Query metrics to record
        """
        self.queries.append(metrics)
        self._save_metrics()
    
    def _save_metrics(self) -> None:
        """Save metrics to file."""
        try:
            with open(self.metrics_file, 'a') as f:
                # Append as JSON lines
                f.write(json.dumps({
                    'query': self.queries[-1].query,
                    'timestamp': self.queries[-1].timestamp,
                    'retrieval_time': self.queries[-1].retrieval_time,
                    'generation_time': self.queries[-1].generation_time,
                    'total_time': self.queries[-1].total_time,
                    'num_chunks': self.queries[-1].num_chunks_retrieved,
                    'answer_length': self.queries[-1].answer_length,
                    'success': self.queries[-1].success,
                    'error': self.queries[-1].error
                }) + '\n')
        except Exception as e:
            print(f"Warning: Failed to save metrics: {e}")
    
    def get_summary(self) -> Dict:
        """Get summary statistics.
        
        Returns:
            Dictionary with summary metrics
        """
        if not self.queries:
            return {}
        
        successful = [q for q in self.queries if q.success]
        
        return {
            'total_queries': len(self.queries),
            'successful_queries': len(successful),
            'failed_queries': len(self.queries) - len(successful),
            'avg_retrieval_time': sum(q.retrieval_time for q in successful) / len(successful) if successful else 0,
            'avg_generation_time': sum(q.generation_time for q in successful) / len(successful) if successful else 0,
            'avg_total_time': sum(q.total_time for q in successful) / len(successful) if successful else 0,
        }
