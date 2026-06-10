import { useRef, useEffect, useState, useCallback } from 'react';
import { Send, MessageSquare, FileText } from 'lucide-react';
import type { Message, ProgressStep } from '../types';
import { MessageBubble, StreamingProgressBubble } from './MessageBubble';

interface Props {
  messages: Message[];
  loading: boolean;
  streamProgress: ProgressStep[];
  onSend: (question: string) => void;
  sessionName: string;
  userId: string;
  datasetName?: string;
  hasDocuments: boolean;
}

export function ChatWindow({ messages, loading, streamProgress, onSend, sessionName, userId, datasetName, hasDocuments }: Props) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, streamProgress.length]);

  const handleSubmit = useCallback(() => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    onSend(q);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [input, loading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  const canSend = input.trim().length > 0 && !loading;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
          <span className="font-bold text-brand-900 text-sm">{sessionName}</span>
          <span className="text-gray-300">·</span>
          <span className="px-2 py-0.5 rounded-md bg-brand-50 border border-brand-100 text-xs font-mono text-brand-700">
            {userId}
          </span>
        </div>
        {datasetName && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-brand-600 bg-brand-50 border border-brand-100 px-2.5 py-1 rounded-full">
            <FileText className="w-3.5 h-3.5" />
            <span className="font-mono truncate max-w-[200px]">{datasetName}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
        {messages.length === 0 && !loading ? (
          <EmptyState hasDocuments={hasDocuments} />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {loading && <StreamingProgressBubble steps={streamProgress} />}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 md:px-8 pb-4 pt-2 bg-white border-t border-gray-200">
        <div className={`flex items-end gap-2 p-2 rounded-2xl border shadow-sm transition-all ${
          canSend ? 'border-brand-400 shadow-brand-100' : 'border-gray-200'
        } bg-white`}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={
              hasDocuments
                ? 'Ask a question about your documents…'
                : 'Upload a document first, then ask questions…'
            }
            disabled={loading}
            rows={1}
            className="flex-1 resize-none outline-none text-sm text-gray-800 placeholder-gray-400 leading-relaxed px-2 py-1.5 max-h-40 bg-transparent disabled:opacity-50"
          />
          <button
            onClick={handleSubmit}
            disabled={!canSend}
            style={canSend ? { background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' } : undefined}
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all
              text-white hover:opacity-90 active:scale-95
              disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:scale-100"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-gray-400 mt-1.5 text-center">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

function EmptyState({ hasDocuments }: { hasDocuments: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[420px] text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-5 shadow-sm">
        <MessageSquare className="w-9 h-9 text-brand-400" />
      </div>
      <h3 className="text-xl font-bold text-brand-900 mb-2">
        {hasDocuments ? 'Start your conversation' : 'Ready to assist you'}
      </h3>
      <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
        {hasDocuments
          ? 'Ask any question about the documents you have uploaded. Our AI will search and synthesize the most relevant information for you.'
          : 'Upload a clinical or patient document using the panel on the left, then start asking questions about its contents.'}
      </p>
      {!hasDocuments && (
        <div className="mt-6 flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl shadow-sm">
          <FileText className="w-4 h-4 text-amber-500" />
          <span className="text-sm text-amber-700 font-semibold">Upload a document to get started</span>
        </div>
      )}
      {hasDocuments && (
        <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-sm">
          {['What are the key findings?', 'Summarize the document', 'What are the next steps?'].map((hint) => (
            <div key={hint} className="px-3 py-2 rounded-xl border border-brand-100 bg-brand-50 text-xs text-brand-700 font-medium">
              {hint}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
