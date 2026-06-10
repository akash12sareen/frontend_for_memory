import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, Paperclip, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import type { UploadResult } from '../types';

interface Props {
  userId: string;
  onUpload: (file: File, refFile?: File | null) => Promise<void>;
  uploadedDocs: UploadResult[];
  loading: boolean;
  error: string | null;
}

export function DocumentUpload({ userId, onUpload, uploadedDocs, loading, error }: Props) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const refFileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || loading) return;
    await onUpload(selectedFile, refFile);
    setSelectedFile(null);
    setRefFile(null);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onClick={() => !selectedFile && fileRef.current?.click()}
          className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer
            ${dragging
              ? 'border-brand-500 bg-brand-50 scale-[1.01]'
              : 'border-brand-200 hover:border-brand-400 hover:bg-brand-50'
            }
            ${selectedFile ? 'cursor-default' : ''}
          `}
        >
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.pptx"
            onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])}
          />

          {selectedFile ? (
            <div className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-brand-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">{formatBytes(selectedFile.size)}</p>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-6 text-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                dragging ? 'bg-brand-100' : 'bg-gray-100'
              }`}>
                <Upload className={`w-5 h-5 ${dragging ? 'text-brand-600' : 'text-gray-400'}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">Drop file here or click to browse</p>
                <p className="text-xs text-gray-400 mt-0.5">PDF, DOCX, TXT, CSV, XLSX, PPTX</p>
              </div>
            </div>
          )}
        </div>

        {/* Reference file */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refFileRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-800 transition-colors font-medium"
          >
            <Paperclip className="w-3.5 h-3.5" />
            {refFile ? refFile.name : 'Add reference file (optional)'}
          </button>
          {refFile && (
            <button type="button" onClick={() => setRefFile(null)} className="text-gray-400 hover:text-red-500 transition-colors">
              <X className="w-3 h-3" />
            </button>
          )}
          <input
            ref={refFileRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setRefFile(e.target.files[0])}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedFile || loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold bg-brand-800
            hover:opacity-90 active:scale-95 transition-all shadow-sm
            disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
          style={(!(!selectedFile || loading)) ? {background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)'} : undefined}
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" />Indexing…</>
          ) : (
            <><Upload className="w-4 h-4" />Upload & Index</>
          )}
        </button>
      </form>

      {/* Uploaded documents list */}
      {uploadedDocs.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-brand-700 uppercase tracking-widest">
            Indexed Documents
          </p>
          <div className="space-y-1.5">
            {uploadedDocs.map((doc, i) => (
              <div
                key={`${doc.filename}-${i}`}
                className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200"
              >
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{doc.filename}</p>
                  <p className="text-[11px] text-gray-500 truncate font-mono">{doc.dataset}</p>
                  {doc.custom_prompt_used && (
                    <span className="text-[10px] text-pink-600 font-semibold">Custom prompt active</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {uploadedDocs.length === 0 && (
        <div className="text-center py-4 border border-dashed border-brand-100 rounded-xl">
          <FileText className="w-7 h-7 text-brand-200 mx-auto mb-1.5" />
          <p className="text-xs text-gray-400 font-medium">No documents indexed yet</p>
          <p className="text-xs text-brand-400 font-mono mt-0.5">{userId}</p>
        </div>
      )}
    </div>
  );
}
