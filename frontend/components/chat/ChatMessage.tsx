'use client';

import { Brain, User2Icon } from 'lucide-react';
import ThinkingDots from './ThinkingDots';
import MarkdownRenderer from './MarkdownRenderer';

export interface MessageData {
  role: 'user' | 'assistant';
  content: string;
  sources?: number[];
}

interface ChatMessageProps {
  message: MessageData;
  isLastMessage: boolean;
  sending: boolean;
  onSource: (page: number) => void;
  onRetry?: () => void;
}

export default function ChatMessage({
  message,
  isLastMessage,
  sending,
  onSource,
  onRetry,
}: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isGenerating = sending && isLastMessage && !isUser;
  const isEmptyAssistant = !isUser && !message.content;

  return (
    <div
      className={`flex gap-2.5 items-start ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      <div
        className={`p-1.5 rounded-full shrink-0 mt-0.5 shadow-sm ${
          isUser
            ? 'bg-[#adf73f] text-black'
            : 'bg-[#222] text-[#adf73f]'
        }`}
      >
        {isUser ? <User2Icon size={16} /> : <Brain size={16} />}
      </div>

      <div
        className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm font-sans tracking-normal ${
          isUser
            ? 'bg-[#adf73f] text-black font-normal whitespace-pre-wrap break-words'
            : 'bg-[#181818] text-gray-200 border border-[#262626]'
        }`}
      >
        {isUser ? (
          <div className="font-normal">{message.content}</div>
        ) : isEmptyAssistant && isGenerating ? (
          <ThinkingDots />
        ) : (
          <MarkdownRenderer
            content={message.content}
            isGenerating={isGenerating}
          />
        )}

        {message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-[#292929] flex items-center gap-1.5 flex-wrap font-sans">
            <span className="text-[10px] text-gray-400 font-medium">
              Sources:
            </span>
            {message.sources.map((srcPage) => (
              <button
                aria-label={`Open PDF page ${srcPage}`}
                onClick={() => onSource(srcPage)}
                key={srcPage}
                className="cursor-pointer hover:border-[#adf73f] text-xs bg-[#242424] text-[#adf73f] px-2 py-1 rounded border border-[#383838] font-mono"
              >
                p. {srcPage}
              </button>
            ))}
          </div>
        )}
        {onRetry && !isUser && !sending && (
          <button className="mt-3 text-xs text-zinc-400 hover:text-[#adf73f] cursor-pointer"
            title="Generate a new response and keep the previous one" onClick={onRetry}>
            Regenerate
          </button>
        )}
      </div>
    </div>
  );
}
