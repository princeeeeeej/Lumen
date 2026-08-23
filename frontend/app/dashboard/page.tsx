'use client';

import { FileText, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDocumentStore } from '../store/documentStore';
import dynamic from 'next/dynamic';
import MobileTabs from '@/components/chat/MobileTabs';
import ChatMessage, { MessageData } from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';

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
  const [question, setQuestion] = useState('');
  const { selectedDoc } = useDocumentStore();
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  // Mobile Tab Toggle State: 'chat' | 'pdf'
  const [mobileTab, setMobileTab] = useState<'chat' | 'pdf'>('chat');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  useEffect(() => {
    if (!selectedDoc) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      setLoadingMessages(true);

      try {
        const token = localStorage.getItem('token');

        const res = await fetch(
          `http://localhost:8000/api/documents/${selectedDoc.id}/history`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!res.ok) {
          setMessages([]);
          return;
        }

        const data: MessageData[] = await res.json();
        setMessages(data);
      } catch (err) {
        console.error(err);
        setMessages([]);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [selectedDoc]);

  if (!selectedDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[#888] text-sm p-6 text-center h-full">
        <FileText size={40} className="mb-3 text-[#333]" />
        <p>Select a document from the sidebar to start chatting</p>
      </div>
    );
  }

  const sendQuestion = async () => {
    if (!selectedDoc || !question.trim() || sending) return;

    const token = localStorage.getItem('token');
    const currentQuestion = question.trim();
    setQuestion('');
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
      const response = await fetch('http://127.0.0.1:8000/api/chat/stream', {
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
          if (errData.detail) errorMsg = errData.detail;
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

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue;

          const data = line.replace('data: ', '').trim();

          if (data === '[DONE]') break;

          try {
            const parsed = JSON.parse(data);

            if (parsed.token) {
              setMessages((prev) => {
                const copy = [...prev];
                const lastMsg = copy[copy.length - 1];
                if (lastMsg && lastMsg.role === 'assistant') {
                  copy[copy.length - 1] = {
                    ...lastMsg,
                    content: lastMsg.content + parsed.token,
                  };
                }
                return copy;
              });
            }

            if (parsed.sources) {
              setMessages((prev) => {
                const copy = [...prev];
                const lastMsg = copy[copy.length - 1];
                if (lastMsg && lastMsg.role === 'assistant') {
                  copy[copy.length - 1] = {
                    ...lastMsg,
                    sources: parsed.sources,
                  };
                }
                return copy;
              });
            }
          } catch {
            // Ignore malformed SSE chunks gracefully
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => {
        const copy = [...prev];
        const lastMsg = copy[copy.length - 1];
        if (lastMsg && lastMsg.role === 'assistant' && !lastMsg.content) {
          copy[copy.length - 1] = {
            ...lastMsg,
            content: 'Connection error or generation failed. Please try again.',
          };
        }
        return copy;
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row flex-1 h-full w-full overflow-hidden bg-[#0c0c0c]">
      {/* Mobile Screen Navigation Toggle Tabs */}
      <MobileTabs activeTab={mobileTab} onTabChange={setMobileTab} />

      {/* PDF View Container */}
      <div
        className={`w-full md:w-1/2 h-full border-r border-[#242424] flex-1 ${
          mobileTab === 'pdf' ? 'block' : 'hidden md:block'
        }`}
      >
        <PDFViewer
          documentId={selectedDoc.id}
          token={localStorage.getItem('token') ?? ''}
        />
      </div>

      {/* Chat Conversation Container */}
      <div
        className={`w-full md:w-1/2 flex flex-col h-full flex-1 ${
          mobileTab === 'chat' ? 'flex' : 'hidden md:flex'
        }`}
      >
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4">
          {loadingMessages ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="animate-spin text-[#adf73f]" size={24} />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-[#666] text-sm">
              <p>Ask your first question about this document.</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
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
          onSend={sendQuestion}
          sending={sending}
        />
      </div>
    </div>
  );
}
