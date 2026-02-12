import { Message as MessageType } from '@/types/chat';
import { Message } from './Message';
import { WelcomeScreen } from './WelcomeScreen';
import { TypingIndicator } from './TypingIndicator';
import { AnimatePresence } from 'framer-motion';

interface MessageListProps {
  messages: MessageType[];
  onSuggestedPrompt?: (prompt: string) => void;
  isLoading?: boolean;
}

export const MessageList = ({ messages, onSuggestedPrompt, isLoading }: MessageListProps) => {
  if (messages.length === 0) {
    return <WelcomeScreen onSuggestedPrompt={onSuggestedPrompt || (() => {})} />;
  }

  return (
    <div className="space-y-6">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      <AnimatePresence>
        {isLoading && <TypingIndicator />}
      </AnimatePresence>
    </div>
  );
};
