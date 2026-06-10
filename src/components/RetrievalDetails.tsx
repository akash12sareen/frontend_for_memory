import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, Lightbulb, FileText, Hash } from 'lucide-react';
import type { Retrieval } from '../types';

const SEARCH_TYPE_COLORS: Record<string, string> = {
  TEMPORAL:  'bg-violet-100 text-violet-700 border-violet-200',
  SEMANTIC:  'bg-teal-100 text-teal-700 border-teal-200',
  HYBRID:    'bg-amber-100 text-amber-700 border-amber-200',
  KEYWORD:   'bg-emerald-100 text-emerald-700 border-emerald-200',
};

interface Props {
  retrieval: Retrieval;
  effectiveQuestion?: string;
  originalQuestion?: string;
}

export function RetrievalDetails({ retrieval, effectiveQuestion, originalQuestion }: Props) {
  const [open, setOpen] = useState(false);
  const badgeClass =
    SEARCH_TYPE_COLORS[retrieval.search_type_used] ??
    'bg-brand-100 text-brand-700 border-brand-200';

  const questionChanged =
    effectiveQuestion && originalQuestion && effectiveQuestion !== originalQuestion;

  return (
    <div className="mt-2 rounded-xl border border-brand-100 bg-brand-50 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-brand-600 hover:bg-brand-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Search className="w-3.5 h-3.5" />
          <span>Retrieval Details</span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-bold ${badgeClass}`}>
            {retrieval.search_type_used}
          </span>
          <span className="text-brand-400">
            {retrieval.top_chunks.length} chunk{retrieval.top_chunks.length !== 1 ? 's' : ''}
          </span>
        </div>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-brand-100">
          {questionChanged && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-700">Query reformulated</p>
                <p className="text-xs text-amber-600 mt-0.5">{effectiveQuestion}</p>
              </div>
            </div>
          )}

          {retrieval.strategy_reasoning && (
            <div className="flex items-start gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
              <p className="text-xs text-brand-600 italic">{retrieval.strategy_reasoning}</p>
            </div>
          )}

          {retrieval.top_chunks.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-brand-700 uppercase tracking-widest">Top Chunks</p>
              {retrieval.top_chunks.map((chunk) => (
                <div
                  key={chunk.rank}
                  className="rounded-lg border border-brand-100 bg-white p-3 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-brand-800 text-white text-[10px] font-bold">
                      {chunk.rank}
                    </span>
                    <span className="text-[11px] uppercase font-bold text-brand-500 flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {chunk.kind}
                    </span>
                    {chunk.score !== null && (
                      <span className="ml-auto text-[11px] text-gray-400 flex items-center gap-1">
                        <Hash className="w-3 h-3" />
                        {typeof chunk.score === 'number' ? chunk.score.toFixed(3) : chunk.score}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                    {chunk.text_preview}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
