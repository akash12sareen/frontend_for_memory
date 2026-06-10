export interface TopChunk {
  rank: number;
  text_preview: string;
  score: number | null;
  kind: string;
}

export interface Retrieval {
  search_type_used: string;
  strategy_reasoning: string;
  reference_file: string | null;
  top_chunks: TopChunk[];
}

export interface MessageMetadata {
  dataset?: string;
  effectiveQuestion?: string;
  originalQuestion?: string;
  retrieval?: Retrieval;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  metadata?: MessageMetadata;
}

export interface Session {
  id: string;
  name: string;
  createdAt: string;
}

export interface UploadResult {
  status: string;
  dataset: string;
  filename: string;
  reference_file: string | null;
  custom_prompt_used: boolean;
}

export interface QueryResult {
  user_id: string;
  dataset: string;
  question: string;
  effective_question: string;
  answer: string;
  session_id: string;
  retrieval: Retrieval;
}

export interface ProgressStep {
  step: number;
  label: string;
  detail: string;
}

export interface StreamDoneEvent {
  user_id: string;
  dataset: string;
  datasets_searched: string[];
  question: string;
  effective_question: string | null;
  answer: string;
  session_id: string;
  retrieval: Retrieval;
  elapsed_ms: number;
}

export interface AppState {
  activeUserId: string;
  sessions: Session[];
  activeSessionId: string;
  uploadedDocuments: Record<string, UploadResult[]>;
  messagesBySession: Record<string, Message[]>;
  uploadLoading: boolean;
  queryLoading: boolean;
  uploadError: string | null;
  queryError: string | null;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
