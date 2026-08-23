'use client';

import { Loader2, Send } from 'lucide-react';

interface ChatInputProps {
  question: string;
  setQuestion: (val: string) => void;
  onSend: () => void;
  sending: boolean;
}

export default function ChatInput({
  question,
  setQuestion,
  onSend,
  sending,
}: ChatInputProps) {
  return (
    <div className="border-t border-[#242424] p-3 md:p-4 w-full bg-black sticky bottom-0 z-10 pb-[calc(0.75rem+env(safe-area-inset-bottom))] scrollbar-none">
      <div className="flex items-center gap-2 max-w-full">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 rounded-xl border border-[#333] bg-[#111] px-4 py-3 text-xs sm:text-sm text-white placeholder-gray-400 outline-none focus:border-[#adf73f] focus:bg-black transition-colors font-sans"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
        />
        <button
          className="p-3 rounded-xl bg-[#adf73f] hover:bg-[#9ee232] text-black font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 shadow-xs"
          onClick={onSend}
          disabled={sending || !question.trim()}
          aria-label="Send message"
        >
          {sending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </div>
    </div>
  );
}
