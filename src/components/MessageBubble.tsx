import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, CheckCircle, Loader2 } from 'lucide-react';
import type { Message, ProgressStep } from '../types';
import { RetrievalDetails } from './RetrievalDetails';

interface Props { message: Message }

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}>
      <div
        style={isUser ? { background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' } : undefined}
        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
          isUser ? 'text-white' : 'bg-white border-2 border-brand-100 text-brand-700'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div className={`flex flex-col max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          style={isUser ? { background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' } : undefined}
          className={`rounded-2xl px-4 py-3 shadow-sm ${
            isUser
              ? 'text-white rounded-tr-sm'
              : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'
          }`}
        >
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {message.metadata?.dataset && (
          <span className="mt-1 text-[11px] text-brand-400 px-1 font-mono">
            {message.metadata.dataset}
          </span>
        )}
        {message.metadata?.retrieval && (
          <div className="w-full mt-1">
            <RetrievalDetails
              retrieval={message.metadata.retrieval}
              effectiveQuestion={message.metadata.effectiveQuestion}
              originalQuestion={message.metadata.originalQuestion}
            />
          </div>
        )}
        <span className="mt-1 text-[10px] text-gray-400 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

// ── Step icons ────────────────────────────────────────────────────────────────

const STEP_ICONS: Record<number, string> = {
  1: '💬', 2: '🧭', 3: '🗄️', 4: '🔍', 5: '✍️',
};

function stepLabel(n: number) {
  return ['', 'Session', 'Strategy', 'Datasets', 'Searching', 'Generating'][n] ?? `Step ${n}`;
}

// ── Streaming progress bubble ─────────────────────────────────────────────────

export function StreamingProgressBubble({ steps }: { steps: ProgressStep[] }) {
  // Latest detail per step number
  const byStep: Record<number, ProgressStep> = {};
  for (const s of steps) byStep[s.step] = s;

  const maxStep = steps.length > 0 ? Math.max(...steps.map((s) => s.step)) : 0;
  const allStepNums = Array.from({ length: maxStep }, (_, i) => i + 1);

  return (
    <div className="flex gap-3">
      <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-white border-2 border-brand-100 text-brand-700 shadow-sm">
        <Bot className="w-4 h-4" />
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-[78%] min-w-[260px]">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-gray-100">
          <Loader2 className="w-4 h-4 text-brand-600 animate-spin shrink-0" />
          <span className="text-sm font-bold text-brand-800">Searching your documents…</span>
        </div>

        {/* Steps */}
        <div className="space-y-2">
          {allStepNums.map((n) => {
            const s = byStep[n];
            const isActive = n === maxStep;
            const isDone = n < maxStep;

            return (
              <div key={n} className="flex items-start gap-2.5">
                {/* Status icon */}
                <div className="shrink-0 mt-0.5">
                  {isDone ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ) : isActive ? (
                    <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px]">{STEP_ICONS[n] ?? '▸'}</span>
                    <span className={`text-xs font-bold ${isDone ? 'text-gray-500' : isActive ? 'text-brand-800' : 'text-gray-400'}`}>
                      {s?.label ?? stepLabel(n)}
                    </span>
                  </div>
                  {s?.detail && (
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed truncate max-w-[320px]" title={s.detail}>
                      {s.detail}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Pulse row while waiting for first event */}
          {steps.length === 0 && (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-brand-400 animate-spin" />
              <span className="text-xs text-gray-400">Initialising…</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
