import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiCpu, FiCopy, FiThumbsUp, FiThumbsDown, FiCheck } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message as MessageType } from '@/types/chat';
import { SourceCard } from './SourceCard';
import { Badge } from '@/components/common/Badge';
import { formatDuration } from '@/utils/formatters';
import { useFeedback } from '@/hooks/useQuery';
import toast from 'react-hot-toast';

interface MessageProps {
  message: MessageType;
}

export const Message = ({ message }: MessageProps) => {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const feedbackMutation = useFeedback();

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (rating: 1 | 5) => {
    if (message.query_id) {
      feedbackMutation.mutate({ query_id: message.query_id, rating });
    }
  };

  const isUser = message.type === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
          isUser ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
        }`}
      >
        {isUser ? <FiUser size={20} /> : <FiCpu size={20} />}
      </div>

      <div className={`flex-1 ${isUser ? 'text-right' : ''}`}>
        <div
          className={`inline-block max-w-3xl rounded-lg p-4 ${
            isUser
              ? 'bg-primary text-white'
              : 'bg-white border border-gray-200'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isInline = !match;
                    
                    return !isInline && match ? (
                      <SyntaxHighlighter
                        style={vscDarkPlus as any}
                        language={match[1]}
                        PreTag="div"
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && (
          <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
            {message.confidence !== undefined && (
              <Badge variant={message.confidence > 0.7 ? 'success' : 'warning'}>
                {Math.round(message.confidence * 100)}% confident
              </Badge>
            )}
            {message.processing_time !== undefined && (
              <span>{formatDuration(message.processing_time)}</span>
            )}
            <button
              onClick={handleCopy}
              className="hover:text-primary transition-colors"
              title="Copy to clipboard"
            >
              {copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
            </button>
            {message.query_id && (
              <>
                <button
                  onClick={() => handleFeedback(5)}
                  className="hover:text-success transition-colors"
                  title="Good response"
                >
                  <FiThumbsUp size={16} />
                </button>
                <button
                  onClick={() => handleFeedback(1)}
                  className="hover:text-error transition-colors"
                  title="Bad response"
                >
                  <FiThumbsDown size={16} />
                </button>
              </>
            )}
          </div>
        )}

        {message.sources && message.sources.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setShowSources(!showSources)}
              className="text-sm text-primary hover:underline"
            >
              {showSources ? 'Hide' : 'Show'} {message.sources.length} source
              {message.sources.length > 1 ? 's' : ''}
            </button>
            {showSources && (
              <div className="mt-2 space-y-2">
                {message.sources.map((source, index) => (
                  <SourceCard key={index} source={source} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
