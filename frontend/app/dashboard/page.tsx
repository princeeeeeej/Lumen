'use client';

import { FileText, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDocumentStore } from '../store/documentStore';
import dynamic from 'next/dynamic';
import MobileTabs from '@/components/chat/MobileTabs';
import ChatMessage, { MessageData } from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';
import { readChatStream } from '@/lib/chatStream';

const PDFViewer = dynamic(() => import('@/components/PDFViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-gray-400">
      <Loader2 className="animate-spin text-[#adf73f] mr-2" size={20} />
      <span>Loading viewer...</span>
    </div>
  ),
});

export default function DashboardPage() {
  const { selectedDoc } = useDocumentStore();
  return <DocumentChat key={selectedDoc?.id} />;
}

function DocumentChat() {
  const activeStream = useRef<AbortController | null>(null);
  useEffect(() => () => activeStream.current?.abort(), []);
  const [question, setQuestion] = useState('');
  const { selectedDoc } = useDocumentStore();
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);

  // Mobile Tab Toggle State: 'chat' | 'pdf'
  const [mobileTab, setMobileTab] = useState<'chat' | 'pdf'>('chat');

  const [view, setView] = useState({ page: 1, answer: '' });
  const [topic, setTopic] = useState('');
  const [historyError, setHistoryError] = useState(false);
  const follow = useRef(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    if (follow.current) messagesEndRef.current?.scrollIntoView({ block: 'end' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  useEffect(() => {
    if (!selectedDoc) return;
    const controller = new AbortController();
    const fetchMessages = async () => {

      try {
        const token = localStorage.getItem('token');

        const res = await fetch(
          `http://localhost:8000/api/documents/${selectedDoc.id}/history`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!res.ok) {
          setHistoryError(true);
          return;
        }

        const data: MessageData[] = await res.json();
        setMessages(data.map(m => ({ ...m, sources: m.sources?.filter(p => p > 0) })));
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setHistoryError(true);
      } finally {
        if (!controller.signal.aborted) setLoadingMessages(false);
      }
    };

    fetchMessages();
    return () => controller.abort();
  }, [selectedDoc]);

  if (!selectedDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[#888] text-sm p-6 text-center h-full">
        <FileText size={40} className="mb-3 text-[#333]" />
        <p>Select a document from the sidebar to start chatting</p>
      </div>
    );
  }

  const sendQuestion = async (prompt?: string) => {
    const currentQuestion = (prompt ?? question).trim();
    if (!selectedDoc || !currentQuestion || sending || loadingMessages || activeStream.current) return;
    const controller = new AbortController();
    activeStream.current = controller;

    const token = localStorage.getItem('token');
    follow.current = true;
    if (!prompt) setQuestion('');
    setSending(true);

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: currentQuestion,
        sources: [],
      },
      {
        role: 'assistant',
        content: '',
        sources: [],
      },
    ]);

    try {
      const response = await fetch('http://localhost:8000/api/chat/stream', {
        signal: controller.signal,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          document_id: selectedDoc.id,
          question: currentQuestion,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Failed to generate answer. Please try again.';
        try {
          const errData = await response.json();
          if (typeof errData.detail === 'string') errorMsg = errData.detail;
        } catch {
          // ignore json parse error
        }
        setMessages((prev) => {
          const copy = [...prev];
          const lastMsg = copy[copy.length - 1];
          if (lastMsg && lastMsg.role === 'assistant') {
            copy[copy.length - 1] = {
              ...lastMsg,
              content: errorMsg,
            };
          }
          return copy;
        });
        return;
      }

      if (!response.body) {
        throw new Error('Readable stream not supported');
      }

      for await (const event of readChatStream(response.body)) {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role !== 'assistant') return prev;
          return [...prev.slice(0, -1), {
            ...last,
            content: last.content + (event.token ?? ''),
            sources: event.sources ?? last.sources,
          }];
        });
      }
    } catch (err) {
      if (!controller.signal.aborted) console.error(err);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role !== 'assistant') return prev;
        return [...prev.slice(0, -1), {
          ...last,
          content: last.content + (controller.signal.aborted
            ? '\n\n_Generation stopped._' : '\n\n_Response interrupted. Try again._'),
        }];
      });
    } finally {
      activeStream.current = null;
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row flex-1 h-full w-full overflow-hidden bg-[#0c0c0c]">
      {/* Mobile Screen Navigation Toggle Tabs */}
      <MobileTabs activeTab={mobileTab} onTabChange={setMobileTab} />

      {/* PDF View Container */}
      <div
        className={`min-h-0 min-w-0 w-full md:w-1/2 border-r border-[#242424] flex-1 ${
          mobileTab === 'pdf' ? 'block' : 'hidden md:block'
        }`}
      >
        <PDFViewer
          view={view}
          onPage={(page) => setView({ page, answer: '' })}
          onTopic={setTopic}
          documentId={selectedDoc.id}
          token={localStorage.getItem('token') ?? ''}
        />
      </div>

      {/* Chat Conversation Container */}
      <div
        className={`min-h-0 min-w-0 w-full md:w-1/2 flex-col flex-1 ${
          mobileTab === 'chat' ? 'flex' : 'hidden md:flex'
        }`}
      >
        {/* Messages Stream */}
        <div onScroll={e => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }} className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4">
          {loadingMessages ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="animate-spin text-[#adf73f]" size={24} />
            </div>
          ) : historyError ? (
            <p role="alert" className="text-sm text-amber-200">Could not load chat history. Refresh to retry.</p>
          ) : messages.length === 0 ? (
            <div className="flex flex-col justify-center min-h-full mx-auto max-w-sm gap-2 font-sans">
              <p className="truncate text-xs text-zinc-400">{selectedDoc.filename}</p>
              <h2 className="text-xl font-medium mb-3">What would you like to know?</h2>
              {[
                topic ? `What does this PDF say about ${topic}?` : 'What are the main ideas in this PDF?',
                'Explain the key terms in simple language.',
                'Give me three review questions with answers.',
              ].map(prompt => (
                <button key={prompt} onClick={() => sendQuestion(prompt)}
                  className="text-left text-sm text-zinc-300 border border-zinc-800 rounded-xl px-4 py-3 hover:border-[#adf73f] hover:text-white cursor-pointer">
                  {prompt}
                </button>
              ))}
            </div>
          ) : (
            messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                onSource={page => {
                  setView({ page, answer: message.content });
                  setMobileTab('pdf');
                }}
                onRetry={index === messages.length - 1 && messages[index - 1]?.role === 'user'
                  ? () => sendQuestion(messages[index - 1].content) : undefined}
                isLastMessage={index === messages.length - 1}
                sending={sending}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <ChatInput
          question={question}
          setQuestion={setQuestion}
          disabled={loadingMessages}
          onStop={() => activeStream.current?.abort()}
          onSend={() => sendQuestion()}
          sending={sending}
        />
      </div>
    </div>
  );
}
